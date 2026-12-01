package com.niyutam.bussiness_details.dto;

import com.niyutam.bussiness_details.enums.DocumentCategory;
import java.time.Instant;

public record DocumentDto(
    Long id,
    DocumentCategory category,
    String originalFilename,
    String contentType,
    long fileSize,
    String notes,
    Instant createdAt
) {}
