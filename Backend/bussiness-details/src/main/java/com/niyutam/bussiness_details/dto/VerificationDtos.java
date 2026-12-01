package com.niyutam.bussiness_details.dto;

import com.niyutam.bussiness_details.enums.ApplicationStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.time.Instant;
import java.util.List;
import java.util.Set;

public final class VerificationDtos {

    private VerificationDtos() {}

    public record ProgressUpdateRequest(
        @NotBlank(message = "Step identifier is required.")
        String currentStep,
        String markCompletedStep
    ) {}

    public record SubmitApplicationRequest(
        boolean termsAccepted,

        @NotBlank(message = "Authorized signatory name is required.")
        @Size(max = 150, message = "Signatory name must not exceed 150 characters.")
        String declarationName
    ) {}

    public record AdminDecisionRequest(
        @Size(max = 1000, message = "Remarks must not exceed 1000 characters.")
        String remarks
    ) {}

    public record VerificationHistoryDto(
        Long id,
        ApplicationStatus fromStatus,
        ApplicationStatus toStatus,
        String actorEmail,
        String actorRole,
        String remarks,
        Instant createdAt
    ) {}

    public record VerificationStatusDto(
        Long applicationId,
        ApplicationStatus status,
        String currentStep,
        Set<String> completedSteps,
        boolean termsAccepted,
        String declarationName,
        Instant submittedAt,
        Instant reviewedAt,
        String reviewedByEmail,
        String adminRemarks,
        Instant updatedAt
    ) {}

    public record ApplicationSummaryDto(
        VerificationStatusDto verification,
        AuthDtos.UserInfo applicant,
        BusinessProfileDto profile,
        BusinessDetailsDto businessDetails,
        BusinessOwnershipDto ownership,
        BusinessRepresentativeDto representative,
        List<BusinessLocationDto> locations,
        List<DocumentDto> documents,
        ListingDetailsDto listingDetails,
        AccountDetailsDto accountDetails,
        BusinessPresentationDto presentation,
        List<VerificationHistoryDto> history
    ) {}

    public record AdminApplicationListItemDto(
        Long applicationId,
        String applicantName,
        String applicantEmail,
        String legalEntityName,
        String country,
        String registrationNumber,
        ApplicationStatus status,
        Instant submittedAt,
        Instant reviewedAt,
        Instant updatedAt
    ) {}
}
