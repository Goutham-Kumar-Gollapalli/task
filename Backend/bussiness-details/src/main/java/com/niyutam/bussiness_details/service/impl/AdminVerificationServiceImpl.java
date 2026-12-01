package com.niyutam.bussiness_details.service.impl;

import com.niyutam.bussiness_details.dto.VerificationDtos.AdminApplicationListItemDto;
import com.niyutam.bussiness_details.dto.VerificationDtos.ApplicationSummaryDto;
import com.niyutam.bussiness_details.entity.*;
import com.niyutam.bussiness_details.enums.ApplicationStatus;
import com.niyutam.bussiness_details.enums.Role;
import com.niyutam.bussiness_details.exception.BadRequestException;
import com.niyutam.bussiness_details.exception.ResourceNotFoundException;
import com.niyutam.bussiness_details.repository.*;
import com.niyutam.bussiness_details.service.AdminVerificationService;
import com.niyutam.bussiness_details.service.ApplicationSummaryLoader;
import java.time.Instant;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class AdminVerificationServiceImpl implements AdminVerificationService {

    private final VerificationApplicationRepository applicationRepository;
    private final BusinessDetailsRepository detailsRepository;
    private final BusinessOwnershipRepository ownershipRepository;
    private final VerificationHistoryRepository historyRepository;
    private final ApplicationSummaryLoader summaryLoader;

    public AdminVerificationServiceImpl(
        VerificationApplicationRepository applicationRepository,
        BusinessDetailsRepository detailsRepository,
        BusinessOwnershipRepository ownershipRepository,
        VerificationHistoryRepository historyRepository,
        ApplicationSummaryLoader summaryLoader
    ) {
        this.applicationRepository = applicationRepository;
        this.detailsRepository = detailsRepository;
        this.ownershipRepository = ownershipRepository;
        this.historyRepository = historyRepository;
        this.summaryLoader = summaryLoader;
    }

    @Override
    @Transactional(readOnly = true)
    public Page<AdminApplicationListItemDto> listApplications(ApplicationStatus status, Pageable pageable) {
        Page<VerificationApplication> page = status == null
            ? applicationRepository.findAll(pageable)
            : applicationRepository.findByStatus(status, pageable);

        return page.map(app -> {
            BusinessDetails details = detailsRepository.findByApplicationId(app.getId()).orElse(null);
            BusinessOwnership ownership = ownershipRepository.findByApplicationId(app.getId()).orElse(null);
            return new AdminApplicationListItemDto(
                app.getId(),
                app.getUser().getFullName(),
                app.getUser().getEmail(),
                ownership != null ? ownership.getLegalEntityName() : null,
                details != null ? details.getCountry() : null,
                details != null ? details.getRegistrationNumber() : null,
                app.getStatus(),
                app.getSubmittedAt(),
                app.getReviewedAt(),
                app.getUpdatedAt()
            );
        });
    }

    @Override
    @Transactional(readOnly = true)
    public ApplicationSummaryDto getApplicationDetail(Long applicationId) {
        VerificationApplication app = findApplication(applicationId);
        return summaryLoader.loadSummary(app);
    }

    @Override
    public ApplicationSummaryDto markUnderReview(Long applicationId, String adminEmail, String remarks) {
        VerificationApplication app = findApplication(applicationId);
        if (app.getStatus() != ApplicationStatus.SUBMITTED && app.getStatus() != ApplicationStatus.UNDER_REVIEW) {
            throw new BadRequestException("Only submitted applications can be moved to UNDER_REVIEW.");
        }
        return transitionStatus(
            app,
            ApplicationStatus.UNDER_REVIEW,
            adminEmail,
            hasText(remarks) ? remarks.trim() : "Application opened for verification review."
        );
    }

    @Override
    public ApplicationSummaryDto approveApplication(Long applicationId, String adminEmail, String remarks) {
        VerificationApplication app = findApplication(applicationId);
        if (app.getStatus() != ApplicationStatus.SUBMITTED && app.getStatus() != ApplicationStatus.UNDER_REVIEW) {
            throw new BadRequestException("Only SUBMITTED or UNDER_REVIEW applications can be approved.");
        }
        return transitionStatus(
            app,
            ApplicationStatus.APPROVED,
            adminEmail,
            hasText(remarks) ? remarks.trim() : "Business verification approved."
        );
    }

    @Override
    public ApplicationSummaryDto rejectApplication(Long applicationId, String adminEmail, String remarks) {
        VerificationApplication app = findApplication(applicationId);
        if (app.getStatus() != ApplicationStatus.SUBMITTED && app.getStatus() != ApplicationStatus.UNDER_REVIEW) {
            throw new BadRequestException("Only SUBMITTED or UNDER_REVIEW applications can be rejected.");
        }
        if (!hasText(remarks)) {
            throw new BadRequestException("Rejection remarks are required so the applicant knows what to fix.");
        }
        return transitionStatus(app, ApplicationStatus.REJECTED, adminEmail, remarks.trim());
    }

    private ApplicationSummaryDto transitionStatus(
        VerificationApplication app,
        ApplicationStatus nextStatus,
        String adminEmail,
        String remarks
    ) {
        ApplicationStatus previous = app.getStatus();
        app.setStatus(nextStatus);
        app.setReviewedAt(Instant.now());
        app.setReviewedByEmail(adminEmail);
        app.setAdminRemarks(remarks);
        VerificationApplication saved = applicationRepository.save(app);

        VerificationHistory history = new VerificationHistory();
        history.setApplication(saved);
        history.setFromStatus(previous);
        history.setToStatus(nextStatus);
        history.setActorEmail(adminEmail);
        history.setActorRole(Role.ADMIN.name());
        history.setRemarks(remarks);
        historyRepository.save(history);

        return summaryLoader.loadSummary(saved);
    }

    private VerificationApplication findApplication(Long applicationId) {
        return applicationRepository.findById(applicationId)
            .orElseThrow(() -> new ResourceNotFoundException("Verification application not found."));
    }

    private boolean hasText(String value) {
        return value != null && !value.trim().isEmpty();
    }
}
