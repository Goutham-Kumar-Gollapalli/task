package com.niyutam.bussiness_details.service;

import com.niyutam.bussiness_details.entity.BusinessDocument;
import com.niyutam.bussiness_details.entity.User;
import com.niyutam.bussiness_details.entity.VerificationApplication;
import com.niyutam.bussiness_details.enums.ApplicationStatus;
import com.niyutam.bussiness_details.exception.BadRequestException;
import com.niyutam.bussiness_details.exception.ResourceNotFoundException;
import com.niyutam.bussiness_details.repository.UserRepository;
import com.niyutam.bussiness_details.repository.VerificationApplicationRepository;
import com.niyutam.bussiness_details.repository.VerificationHistoryRepository;
import com.niyutam.bussiness_details.entity.VerificationHistory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ApplicationContextService {

    private final UserRepository userRepository;
    private final VerificationApplicationRepository applicationRepository;
    private final VerificationHistoryRepository historyRepository;

    public ApplicationContextService(
        UserRepository userRepository,
        VerificationApplicationRepository applicationRepository,
        VerificationHistoryRepository historyRepository
    ) {
        this.userRepository = userRepository;
        this.applicationRepository = applicationRepository;
        this.historyRepository = historyRepository;
    }

    @Transactional
    public VerificationApplication getOrCreateForUser(Long userId) {
        return applicationRepository.findByUserId(userId)
            .orElseGet(() -> {
                User user = userRepository.findById(userId)
                    .orElseThrow(() -> new ResourceNotFoundException("User account not found."));
                VerificationApplication app = new VerificationApplication();
                app.setUser(user);
                app.setStatus(ApplicationStatus.DRAFT);
                app.setCurrentStep("about-you");
                VerificationApplication saved = applicationRepository.save(app);

                VerificationHistory history = new VerificationHistory();
                history.setApplication(saved);
                history.setFromStatus(null);
                history.setToStatus(ApplicationStatus.DRAFT);
                history.setActorEmail(user.getEmail());
                history.setActorRole(user.getRole().name());
                history.setRemarks("Registration application initialized.");
                historyRepository.save(history);

                return saved;
            });
    }

    public void assertEditable(VerificationApplication app) {
        ApplicationStatus status = app.getStatus();
        if (status == ApplicationStatus.SUBMITTED
            || status == ApplicationStatus.UNDER_REVIEW
            || status == ApplicationStatus.APPROVED) {
            throw new BadRequestException(
                "Application cannot be modified while its status is " + status.name() + "."
            );
        }
    }

    public void markInProgressIfDraftOrRejected(VerificationApplication app) {
        if (app.getStatus() == ApplicationStatus.DRAFT || app.getStatus() == ApplicationStatus.REJECTED) {
            ApplicationStatus previous = app.getStatus();
            app.setStatus(ApplicationStatus.IN_PROGRESS);
            if (previous == ApplicationStatus.REJECTED) {
                VerificationHistory history = new VerificationHistory();
                history.setApplication(app);
                history.setFromStatus(previous);
                history.setToStatus(ApplicationStatus.IN_PROGRESS);
                history.setActorEmail(app.getUser().getEmail());
                history.setActorRole(app.getUser().getRole().name());
                history.setRemarks("Applicant resumed editing after rejection.");
                historyRepository.save(history);
            }
        }
    }

    public void ensureNotModifiedAfterSubmission(BusinessDocument doc, VerificationApplication app) {
        if (!doc.getApplication().getId().equals(app.getId())) {
            throw new ResourceNotFoundException("Document not found.");
        }
        assertEditable(app);
    }
}
