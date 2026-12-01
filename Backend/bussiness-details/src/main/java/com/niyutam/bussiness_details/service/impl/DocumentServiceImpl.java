package com.niyutam.bussiness_details.service.impl;

import com.niyutam.bussiness_details.dto.DocumentDto;
import com.niyutam.bussiness_details.entity.BusinessDocument;
import com.niyutam.bussiness_details.entity.VerificationApplication;
import com.niyutam.bussiness_details.enums.DocumentCategory;
import com.niyutam.bussiness_details.enums.Role;
import com.niyutam.bussiness_details.exception.BadRequestException;
import com.niyutam.bussiness_details.exception.ResourceNotFoundException;
import com.niyutam.bussiness_details.mapper.ApplicationMapper;
import com.niyutam.bussiness_details.repository.BusinessDocumentRepository;
import com.niyutam.bussiness_details.repository.VerificationApplicationRepository;
import com.niyutam.bussiness_details.security.CustomUserDetails;
import com.niyutam.bussiness_details.service.ApplicationContextService;
import com.niyutam.bussiness_details.service.DocumentService;
import java.io.IOException;
import java.io.InputStream;
import java.net.MalformedURLException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

@Service
@Transactional
public class DocumentServiceImpl implements DocumentService {

    private static final long MAX_FILE_SIZE_BYTES = 10L * 1024L * 1024L;
    private static final Set<String> ALLOWED_EXTENSIONS = Set.of("pdf", "jpg", "jpeg", "png");
    private static final Map<String, Set<String>> ALLOWED_MIME_BY_EXT = Map.of(
        "pdf", Set.of("application/pdf"),
        "jpg", Set.of("image/jpeg", "image/jpg"),
        "jpeg", Set.of("image/jpeg", "image/jpg"),
        "png", Set.of("image/png")
    );

    private final Path uploadRoot;
    private final ApplicationContextService contextService;
    private final BusinessDocumentRepository documentRepository;
    private final VerificationApplicationRepository applicationRepository;
    private final ApplicationMapper mapper;

    public DocumentServiceImpl(
        @Value("${app.storage.upload-dir}") String uploadDir,
        ApplicationContextService contextService,
        BusinessDocumentRepository documentRepository,
        VerificationApplicationRepository applicationRepository,
        ApplicationMapper mapper
    ) {
        this.uploadRoot = Paths.get(uploadDir).toAbsolutePath().normalize();
        this.contextService = contextService;
        this.documentRepository = documentRepository;
        this.applicationRepository = applicationRepository;
        this.mapper = mapper;
    }

    @Override
    @Transactional(readOnly = true)
    public List<DocumentDto> listDocuments(Long userId) {
        VerificationApplication app = contextService.getOrCreateForUser(userId);
        return documentRepository.findByApplicationIdOrderByCreatedAtDesc(app.getId())
            .stream()
            .map(mapper::toDocumentDto)
            .toList();
    }

    @Override
    public DocumentDto uploadDocument(
        Long userId,
        MultipartFile file,
        DocumentCategory category,
        String notes
    ) {
        if (file == null || file.isEmpty()) {
            throw new BadRequestException("Please select a file to upload.");
        }
        if (file.getSize() > MAX_FILE_SIZE_BYTES) {
            throw new BadRequestException("File size must not exceed 10MB.");
        }

        String originalFilename = sanitizeFilename(file.getOriginalFilename());
        String extension = extractExtension(originalFilename);
        if (!ALLOWED_EXTENSIONS.contains(extension)) {
            throw new BadRequestException("Only PDF, JPG, JPEG, and PNG files are allowed.");
        }

        String contentType = file.getContentType() == null
            ? "application/octet-stream"
            : file.getContentType().toLowerCase(Locale.ROOT);
        if (!ALLOWED_MIME_BY_EXT.get(extension).contains(contentType)) {
            throw new BadRequestException("File MIME type does not match its extension.");
        }

        VerificationApplication app = contextService.getOrCreateForUser(userId);
        contextService.assertEditable(app);
        contextService.markInProgressIfDraftOrRejected(app);
        applicationRepository.save(app);

        String storedFilename = UUID.randomUUID() + "." + extension;
        Path userDir = uploadRoot.resolve("app-" + app.getId()).normalize();
        if (!userDir.startsWith(uploadRoot)) {
            throw new BadRequestException("Invalid storage path.");
        }

        try {
            Files.createDirectories(userDir);
            Path target = userDir.resolve(storedFilename).normalize();
            try (InputStream in = file.getInputStream()) {
                Files.copy(in, target, StandardCopyOption.REPLACE_EXISTING);
            }

            BusinessDocument doc = new BusinessDocument();
            doc.setApplication(app);
            doc.setCategory(category == null ? DocumentCategory.OTHER : category);
            doc.setOriginalFilename(originalFilename);
            doc.setStoredFilename(storedFilename);
            doc.setContentType(contentType);
            doc.setFileSize(file.getSize());
            doc.setStoragePath(target.toString());
            doc.setNotes(notes != null && !notes.trim().isEmpty() ? notes.trim() : null);

            BusinessDocument saved = documentRepository.save(doc);
            return mapper.toDocumentDto(saved);
        } catch (IOException ex) {
            throw new BadRequestException("Failed to store uploaded file.");
        }
    }

    @Override
    @Transactional(readOnly = true)
    public DownloadedDocument downloadDocument(Long documentId, CustomUserDetails requester) {
        BusinessDocument doc = documentRepository.findById(documentId)
            .orElseThrow(() -> new ResourceNotFoundException("Document not found."));

        boolean isAdmin = requester.getRole() == Role.ADMIN;
        boolean isOwner = doc.getApplication().getUser().getId().equals(requester.getId());
        if (!isAdmin && !isOwner) {
            throw new AccessDeniedException("You do not have access to this document.");
        }

        try {
            Path path = Paths.get(doc.getStoragePath()).normalize();
            Resource resource = new UrlResource(path.toUri());
            if (!resource.exists() || !resource.isReadable()) {
                throw new ResourceNotFoundException("Stored document file could not be found.");
            }
            return new DownloadedDocument(resource, doc.getOriginalFilename(), doc.getContentType());
        } catch (MalformedURLException ex) {
            throw new ResourceNotFoundException("Stored document path is invalid.");
        }
    }

    @Override
    public void deleteDocument(Long userId, Long documentId) {
        VerificationApplication app = contextService.getOrCreateForUser(userId);
        BusinessDocument doc = documentRepository.findByIdAndApplicationId(documentId, app.getId())
            .orElseThrow(() -> new ResourceNotFoundException("Document not found."));
        contextService.ensureNotModifiedAfterSubmission(doc, app);

        try {
            Files.deleteIfExists(Paths.get(doc.getStoragePath()));
        } catch (IOException ignored) {
            // Keep metadata cleanup atomic even if underlying file was already removed.
        }
        documentRepository.delete(doc);
    }

    private String sanitizeFilename(String rawName) {
        if (rawName == null || rawName.isBlank()) {
            return "document";
        }
        String base = Paths.get(rawName).getFileName().toString();
        return base.replaceAll("[^a-zA-Z0-9._-]", "_");
    }

    private String extractExtension(String filename) {
        int idx = filename.lastIndexOf('.');
        if (idx < 0 || idx == filename.length() - 1) {
            return "";
        }
        return filename.substring(idx + 1).toLowerCase(Locale.ROOT);
    }
}
