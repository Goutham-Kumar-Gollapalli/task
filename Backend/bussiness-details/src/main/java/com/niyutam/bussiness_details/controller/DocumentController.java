package com.niyutam.bussiness_details.controller;

import com.niyutam.bussiness_details.dto.DocumentDto;
import com.niyutam.bussiness_details.enums.DocumentCategory;
import com.niyutam.bussiness_details.security.CustomUserDetails;
import com.niyutam.bussiness_details.service.DocumentService;
import com.niyutam.bussiness_details.service.DocumentService.DownloadedDocument;
import java.util.List;
import org.springframework.core.io.Resource;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/documents")
public class DocumentController {

    private final DocumentService documentService;

    public DocumentController(DocumentService documentService) {
        this.documentService = documentService;
    }

    @GetMapping
    public ResponseEntity<List<DocumentDto>> listDocuments(@AuthenticationPrincipal CustomUserDetails currentUser) {
        return ResponseEntity.ok(documentService.listDocuments(currentUser.getId()));
    }

    @PostMapping(value = "/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<DocumentDto> uploadDocument(
        @AuthenticationPrincipal CustomUserDetails currentUser,
        @RequestParam("file") MultipartFile file,
        @RequestParam(value = "category", defaultValue = "OTHER") DocumentCategory category,
        @RequestParam(value = "notes", required = false) String notes
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(documentService.uploadDocument(currentUser.getId(), file, category, notes));
    }

    @GetMapping("/{id}/download")
    public ResponseEntity<Resource> downloadDocument(
        @AuthenticationPrincipal CustomUserDetails currentUser,
        @PathVariable Long id,
        @RequestParam(value = "inline", defaultValue = "false") boolean inline
    ) {
        DownloadedDocument downloaded = documentService.downloadDocument(id, currentUser);
        ContentDisposition disposition = (inline
            ? ContentDisposition.inline()
            : ContentDisposition.attachment())
            .filename(downloaded.originalFilename())
            .build();
        return ResponseEntity.ok()
            .contentType(MediaType.parseMediaType(downloaded.contentType()))
            .header(HttpHeaders.CONTENT_DISPOSITION, disposition.toString())
            .body(downloaded.resource());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteDocument(
        @AuthenticationPrincipal CustomUserDetails currentUser,
        @PathVariable Long id
    ) {
        documentService.deleteDocument(currentUser.getId(), id);
        return ResponseEntity.noContent().build();
    }
}
