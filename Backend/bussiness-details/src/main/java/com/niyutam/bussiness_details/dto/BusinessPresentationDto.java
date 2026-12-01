package com.niyutam.bussiness_details.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;
import java.util.List;

public record BusinessPresentationDto(
    @Size(max = 180)
    String headline,

    @Size(max = 3000)
    String brandStory,

    @Size(max = 1000)
    String highlights,

    List<BusinessCertificateDto> certificates,

    Boolean saveAsDraft
) {
    public record BusinessCertificateDto(
        Long id,

        @NotBlank(message = "Certificate name is required.")
        @Size(max = 180)
        String certificateName,

        @NotBlank(message = "Issuing body is required.")
        @Size(max = 180)
        String issuingBody,

        @Size(max = 100)
        String certificateNumber,

        LocalDate issueDate,

        LocalDate expiryDate
    ) {}
}
