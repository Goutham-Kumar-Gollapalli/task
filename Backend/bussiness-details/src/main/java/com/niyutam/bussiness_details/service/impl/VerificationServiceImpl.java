package com.niyutam.bussiness_details.service.impl;

import com.niyutam.bussiness_details.dto.VerificationDtos.ApplicationSummaryDto;
import com.niyutam.bussiness_details.dto.VerificationDtos.ProgressUpdateRequest;
import com.niyutam.bussiness_details.dto.VerificationDtos.SubmitApplicationRequest;
import com.niyutam.bussiness_details.dto.VerificationDtos.VerificationStatusDto;
import com.niyutam.bussiness_details.entity.*;
import com.niyutam.bussiness_details.enums.ApplicationStatus;
import com.niyutam.bussiness_details.exception.BadRequestException;
import com.niyutam.bussiness_details.mapper.ApplicationMapper;
import com.niyutam.bussiness_details.repository.*;
import com.niyutam.bussiness_details.service.ApplicationContextService;
import com.niyutam.bussiness_details.service.ApplicationSummaryLoader;
import com.niyutam.bussiness_details.service.VerificationService;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class VerificationServiceImpl implements VerificationService {

    private final ApplicationContextService contextService;
    private final ApplicationSummaryLoader summaryLoader;
    private final VerificationApplicationRepository applicationRepository;
    private final BusinessProfileRepository profileRepository;
    private final BusinessDetailsRepository detailsRepository;
    private final BusinessOwnershipRepository ownershipRepository;
    private final BusinessRepresentativeRepository representativeRepository;
    private final BusinessLocationRepository locationRepository;
    private final BusinessDocumentRepository documentRepository;
    private final VerificationHistoryRepository historyRepository;
    private final ApplicationMapper mapper;

    public VerificationServiceImpl(
        ApplicationContextService contextService,
        ApplicationSummaryLoader summaryLoader,
        VerificationApplicationRepository applicationRepository,
        BusinessProfileRepository profileRepository,
        BusinessDetailsRepository detailsRepository,
        BusinessOwnershipRepository ownershipRepository,
        BusinessRepresentativeRepository representativeRepository,
        BusinessLocationRepository locationRepository,
        BusinessDocumentRepository documentRepository,
        VerificationHistoryRepository historyRepository,
        ApplicationMapper mapper
    ) {
        this.contextService = contextService;
        this.summaryLoader = summaryLoader;
        this.applicationRepository = applicationRepository;
        this.profileRepository = profileRepository;
        this.detailsRepository = detailsRepository;
        this.ownershipRepository = ownershipRepository;
        this.representativeRepository = representativeRepository;
        this.locationRepository = locationRepository;
        this.documentRepository = documentRepository;
        this.historyRepository = historyRepository;
        this.mapper = mapper;
    }

    @Override
    @Transactional(readOnly = true)
    public VerificationStatusDto getStatus(Long userId) {
        VerificationApplication app = contextService.getOrCreateForUser(userId);
        return mapper.toVerificationStatusDto(app);
    }

    @Override
    public VerificationStatusDto updateProgress(Long userId, ProgressUpdateRequest request) {
        VerificationApplication app = contextService.getOrCreateForUser(userId);
        app.setCurrentStep(request.currentStep().trim());
        if (request.markCompletedStep() != null && !request.markCompletedStep().isBlank()) {
            contextService.assertEditable(app);
            contextService.markInProgressIfDraftOrRejected(app);
            app.getCompletedSteps().add(request.markCompletedStep().trim());
        }
        return mapper.toVerificationStatusDto(applicationRepository.save(app));
    }

    @Override
    @Transactional(readOnly = true)
    public ApplicationSummaryDto getSummary(Long userId) {
        VerificationApplication app = contextService.getOrCreateForUser(userId);
        return summaryLoader.loadSummary(app);
    }

    @Override
    public ApplicationSummaryDto submitApplication(Long userId, SubmitApplicationRequest request) {
        VerificationApplication app = contextService.getOrCreateForUser(userId);
        contextService.assertEditable(app);

        if (!request.termsAccepted()) {
            throw new BadRequestException("You must confirm that the submitted business information is accurate.");
        }

        List<String> missing = new ArrayList<>();
        Long appId = app.getId();

        BusinessProfile profile = profileRepository.findByApplicationId(appId).orElse(null);
        if (profile == null || isBlank(profile.getFirstName()) || isBlank(profile.getEmail())) {
            missing.add("About you");
        }

        BusinessDetails details = detailsRepository.findByApplicationId(appId).orElse(null);
        if (details == null || isBlank(details.getCountry()) || isBlank(details.getRegistrationNumber()) || isBlank(details.getIssuingAuthority())) {
            missing.add("Business details");
        }

        BusinessOwnership ownership = ownershipRepository.findByApplicationId(appId).orElse(null);
        if (ownership == null || isBlank(ownership.getLegalEntityName()) || ownership.getBeneficialOwners().isEmpty()) {
            missing.add("Business ownership");
        }

        BusinessRepresentative rep = representativeRepository.findByApplicationId(appId).orElse(null);
        if (rep == null || isBlank(rep.getFullName()) || isBlank(rep.getIdentityDocumentNumber())) {
            missing.add("Business representative");
        }

        if (locationRepository.findByApplicationIdOrderByPrimaryLocationDescIdAsc(appId).isEmpty()) {
            missing.add("Business locations (Additional verification)");
        }

        if (documentRepository.findByApplicationIdOrderByCreatedAtDesc(appId).isEmpty()) {
            missing.add("Verification documents (Additional verification)");
        }

        if (!missing.isEmpty()) {
            throw new BadRequestException("Please complete all required sections before submitting: " + String.join(", ", missing));
        }

        ApplicationStatus previous = app.getStatus();
        app.setTermsAccepted(true);
        app.setDeclarationName(request.declarationName().trim());
        app.setStatus(ApplicationStatus.SUBMITTED);
        app.setCurrentStep("finish");
        app.getCompletedSteps().add("additional-verification");
        app.getCompletedSteps().add("finish");
        app.setSubmittedAt(Instant.now());
        app.setAdminRemarks(null);
        VerificationApplication saved = applicationRepository.save(app);

        VerificationHistory history = new VerificationHistory();
        history.setApplication(saved);
        history.setFromStatus(previous);
        history.setToStatus(ApplicationStatus.SUBMITTED);
        history.setActorEmail(saved.getUser().getEmail());
        history.setActorRole(saved.getUser().getRole().name());
        history.setRemarks("Application submitted for verification by " + saved.getDeclarationName() + ".");
        historyRepository.save(history);

        return summaryLoader.loadSummary(saved);
    }

    private boolean isBlank(String value) {
        return value == null || value.trim().isEmpty();
    }
}
