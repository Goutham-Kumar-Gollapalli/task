package com.niyutam.bussiness_details.service;

import com.niyutam.bussiness_details.dto.DocumentDto;
import com.niyutam.bussiness_details.enums.DocumentCategory;
import com.niyutam.bussiness_details.security.CustomUserDetails;
import java.util.List;
import org.springframework.core.io.Resource;
import org.springframework.web.multipart.MultipartFile;

public interface DocumentService {
    record DownloadedDocument(Resource resource, String originalFilename, String contentType) {}

    List<DocumentDto> listDocuments(Long userId);
    DocumentDto uploadDocument(Long userId, MultipartFile file, DocumentCategory category, String notes);
    DownloadedDocument downloadDocument(Long documentId, CustomUserDetails requester);
    void deleteDocument(Long userId, Long documentId);
}
