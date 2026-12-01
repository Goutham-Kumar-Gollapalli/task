package com.niyutam.bussiness_details.service;

import com.niyutam.bussiness_details.dto.VerificationDtos.ApplicationSummaryDto;
import com.niyutam.bussiness_details.entity.*;
import com.niyutam.bussiness_details.mapper.ApplicationMapper;
import com.niyutam.bussiness_details.repository.*;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ApplicationSummaryLoader {

    private final BusinessProfileRepository profileRepository;
    private final BusinessDetailsRepository detailsRepository;
    private final BusinessOwnershipRepository ownershipRepository;
    private final BusinessRepresentativeRepository representativeRepository;
    private final BusinessLocationRepository locationRepository;
    private final BusinessDocumentRepository documentRepository;
    private final ListingDetailsRepository listingDetailsRepository;
    private final AccountDetailsRepository accountDetailsRepository;
    private final BusinessStoryRepository storyRepository;
    private final BusinessCertificateRepository certificateRepository;
    private final VerificationHistoryRepository historyRepository;
    private final ApplicationMapper mapper;

    public ApplicationSummaryLoader(
        BusinessProfileRepository profileRepository,
        BusinessDetailsRepository detailsRepository,
        BusinessOwnershipRepository ownershipRepository,
        BusinessRepresentativeRepository representativeRepository,
        BusinessLocationRepository locationRepository,
        BusinessDocumentRepository documentRepository,
        ListingDetailsRepository listingDetailsRepository,
        AccountDetailsRepository accountDetailsRepository,
        BusinessStoryRepository storyRepository,
        BusinessCertificateRepository certificateRepository,
        VerificationHistoryRepository historyRepository,
        ApplicationMapper mapper
    ) {
        this.profileRepository = profileRepository;
        this.detailsRepository = detailsRepository;
        this.ownershipRepository = ownershipRepository;
        this.representativeRepository = representativeRepository;
        this.locationRepository = locationRepository;
        this.documentRepository = documentRepository;
        this.listingDetailsRepository = listingDetailsRepository;
        this.accountDetailsRepository = accountDetailsRepository;
        this.storyRepository = storyRepository;
        this.certificateRepository = certificateRepository;
        this.historyRepository = historyRepository;
        this.mapper = mapper;
    }

    @Transactional(readOnly = true)
    public ApplicationSummaryDto loadSummary(VerificationApplication app) {
        Long appId = app.getId();
        BusinessProfile profile = profileRepository.findByApplicationId(appId).orElse(null);
        BusinessDetails details = detailsRepository.findByApplicationId(appId).orElse(null);
        BusinessOwnership ownership = ownershipRepository.findByApplicationId(appId).orElse(null);
        BusinessRepresentative representative = representativeRepository.findByApplicationId(appId).orElse(null);
        List<BusinessLocation> locations = locationRepository.findByApplicationIdOrderByPrimaryLocationDescIdAsc(appId);
        List<BusinessDocument> documents = documentRepository.findByApplicationIdOrderByCreatedAtDesc(appId);
        ListingDetails listing = listingDetailsRepository.findByApplicationId(appId).orElse(null);
        AccountDetails account = accountDetailsRepository.findByApplicationId(appId).orElse(null);
        BusinessStory story = storyRepository.findByApplicationId(appId).orElse(null);
        List<BusinessCertificate> certificates = certificateRepository.findByApplicationIdOrderByIdAsc(appId);
        List<VerificationHistory> history = historyRepository.findByApplicationIdOrderByCreatedAtDesc(appId);

        return mapper.toSummaryDto(
            app, profile, details, ownership, representative,
            locations, documents, listing, account, story, certificates, history
        );
    }
}
