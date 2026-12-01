package com.niyutam.bussiness_details.service.impl;

import com.niyutam.bussiness_details.dto.*;
import com.niyutam.bussiness_details.dto.BusinessOwnershipDto.BeneficialOwnerDto;
import com.niyutam.bussiness_details.dto.BusinessPresentationDto.BusinessCertificateDto;
import com.niyutam.bussiness_details.entity.*;
import com.niyutam.bussiness_details.exception.BadRequestException;
import com.niyutam.bussiness_details.exception.ResourceNotFoundException;
import com.niyutam.bussiness_details.mapper.ApplicationMapper;
import com.niyutam.bussiness_details.repository.*;
import com.niyutam.bussiness_details.service.ApplicationContextService;
import com.niyutam.bussiness_details.service.BusinessRegistrationService;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class BusinessRegistrationServiceImpl implements BusinessRegistrationService {

    private final ApplicationContextService contextService;
    private final VerificationApplicationRepository applicationRepository;
    private final BusinessProfileRepository profileRepository;
    private final BusinessDetailsRepository detailsRepository;
    private final BusinessOwnershipRepository ownershipRepository;
    private final BusinessRepresentativeRepository representativeRepository;
    private final BusinessLocationRepository locationRepository;
    private final ListingDetailsRepository listingDetailsRepository;
    private final AccountDetailsRepository accountDetailsRepository;
    private final BusinessStoryRepository storyRepository;
    private final BusinessCertificateRepository certificateRepository;
    private final ApplicationMapper mapper;

    public BusinessRegistrationServiceImpl(
        ApplicationContextService contextService,
        VerificationApplicationRepository applicationRepository,
        BusinessProfileRepository profileRepository,
        BusinessDetailsRepository detailsRepository,
        BusinessOwnershipRepository ownershipRepository,
        BusinessRepresentativeRepository representativeRepository,
        BusinessLocationRepository locationRepository,
        ListingDetailsRepository listingDetailsRepository,
        AccountDetailsRepository accountDetailsRepository,
        BusinessStoryRepository storyRepository,
        BusinessCertificateRepository certificateRepository,
        ApplicationMapper mapper
    ) {
        this.contextService = contextService;
        this.applicationRepository = applicationRepository;
        this.profileRepository = profileRepository;
        this.detailsRepository = detailsRepository;
        this.ownershipRepository = ownershipRepository;
        this.representativeRepository = representativeRepository;
        this.locationRepository = locationRepository;
        this.listingDetailsRepository = listingDetailsRepository;
        this.accountDetailsRepository = accountDetailsRepository;
        this.storyRepository = storyRepository;
        this.certificateRepository = certificateRepository;
        this.mapper = mapper;
    }

    @Override
    @Transactional(readOnly = true)
    public BusinessProfileDto getProfile(Long userId) {
        VerificationApplication app = contextService.getOrCreateForUser(userId);
        return mapper.toProfileDto(profileRepository.findByApplicationId(app.getId()).orElse(null));
    }

    @Override
    public BusinessProfileDto saveProfile(Long userId, BusinessProfileDto dto) {
        VerificationApplication app = prepareForEdit(userId);
        boolean isDraft = Boolean.TRUE.equals(dto.saveAsDraft());
        if (!isDraft) {
            requireNonBlank(dto.firstName(), "First name is required.");
            requireNonBlank(dto.lastName(), "Last name is required.");
            requireNonBlank(dto.email(), "Email address is required.");
            requireNonBlank(dto.phoneNumber(), "Phone number is required.");
            requireNonBlank(dto.country(), "Country is required.");
            requireNonBlank(dto.streetAddress(), "Street address is required.");
            requireNonBlank(dto.city(), "City is required.");
            requireNonBlank(dto.postalCode(), "Postal code is required.");
        }

        BusinessProfile profile = profileRepository.findByApplicationId(app.getId())
            .orElseGet(() -> {
                BusinessProfile created = new BusinessProfile();
                created.setApplication(app);
                return created;
            });
        profile.setFirstName(trimOrNull(dto.firstName()));
        profile.setLastName(trimOrNull(dto.lastName()));
        profile.setEmail(trimOrNull(dto.email()));
        profile.setPhoneNumber(trimOrNull(dto.phoneNumber()));
        profile.setJobTitle(trimOrNull(dto.jobTitle()));
        profile.setDateOfBirth(dto.dateOfBirth());
        profile.setNationality(trimOrNull(dto.nationality()));
        profile.setCountry(trimOrNull(dto.country()));
        profile.setStreetAddress(trimOrNull(dto.streetAddress()));
        profile.setCity(trimOrNull(dto.city()));
        profile.setPostalCode(trimOrNull(dto.postalCode()));

        BusinessProfile saved = profileRepository.save(profile);
        updateStepState(app, "about-you", !isDraft);
        return mapper.toProfileDto(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public BusinessDetailsDto getBusinessDetails(Long userId) {
        VerificationApplication app = contextService.getOrCreateForUser(userId);
        return mapper.toBusinessDetailsDto(detailsRepository.findByApplicationId(app.getId()).orElse(null));
    }

    @Override
    public BusinessDetailsDto saveBusinessDetails(Long userId, BusinessDetailsDto dto) {
        VerificationApplication app = prepareForEdit(userId);
        boolean isDraft = Boolean.TRUE.equals(dto.saveAsDraft());
        if (!isDraft) {
            requireNonBlank(dto.country(), "Country or region is required.");
            requireNonBlank(dto.registrationNumber(), "Business registration number is required.");
            requireNonBlank(dto.issuingAuthority(), "Issuing authority is required.");
        }

        BusinessDetails details = detailsRepository.findByApplicationId(app.getId())
            .orElseGet(() -> {
                BusinessDetails created = new BusinessDetails();
                created.setApplication(app);
                return created;
            });
        details.setCountry(hasText(dto.country()) ? dto.country().trim() : "India");
        details.setRegistrationNumber(trimOrNull(dto.registrationNumber()));
        details.setIssuingAuthority(trimOrNull(dto.issuingAuthority()));

        BusinessDetails saved = detailsRepository.save(details);
        updateStepState(app, "business-details", !isDraft);
        return mapper.toBusinessDetailsDto(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public BusinessOwnershipDto getOwnership(Long userId) {
        VerificationApplication app = contextService.getOrCreateForUser(userId);
        return mapper.toOwnershipDto(ownershipRepository.findByApplicationId(app.getId()).orElse(null));
    }

    @Override
    public BusinessOwnershipDto saveOwnership(Long userId, BusinessOwnershipDto dto) {
        VerificationApplication app = prepareForEdit(userId);
        boolean isDraft = Boolean.TRUE.equals(dto.saveAsDraft());
        List<BeneficialOwnerDto> ownerDtos = dto.beneficialOwners() == null ? List.of() : dto.beneficialOwners();
        if (!isDraft) {
            requireNonBlank(dto.legalEntityName(), "Legal business name is required.");
            requireNonBlank(dto.entityType(), "Entity type is required.");
            requireNonBlank(dto.ownershipStructure(), "Ownership structure is required.");
            if (ownerDtos.isEmpty()) {
                throw new BadRequestException("At least one beneficial owner or director is required.");
            }
        }

        BusinessOwnership ownership = ownershipRepository.findByApplicationId(app.getId())
            .orElseGet(() -> {
                BusinessOwnership created = new BusinessOwnership();
                created.setApplication(app);
                return created;
            });
        ownership.setLegalEntityName(trimOrNull(dto.legalEntityName()));
        ownership.setTradingName(trimOrNull(dto.tradingName()));
        ownership.setEntityType(trimOrNull(dto.entityType()));
        ownership.setIncorporationDate(dto.incorporationDate());
        ownership.setOwnershipStructure(trimOrNull(dto.ownershipStructure()));
        ownership.setTaxIdentificationNumber(trimOrNull(dto.taxIdentificationNumber()));

        ownership.getBeneficialOwners().clear();
        for (BeneficialOwnerDto ownerDto : ownerDtos) {
            BeneficialOwner owner = new BeneficialOwner();
            owner.setOwnership(ownership);
            owner.setFullName(ownerDto.fullName().trim());
            owner.setRoleOrTitle(trimOrNull(ownerDto.roleOrTitle()));
            owner.setOwnershipPercentage(ownerDto.ownershipPercentage());
            owner.setDateOfBirth(ownerDto.dateOfBirth());
            owner.setNationality(trimOrNull(ownerDto.nationality()));
            owner.setEmail(trimOrNull(ownerDto.email()));
            owner.setIdDocumentType(trimOrNull(ownerDto.idDocumentType()));
            owner.setIdDocumentNumber(trimOrNull(ownerDto.idDocumentNumber()));
            ownership.getBeneficialOwners().add(owner);
        }

        BusinessOwnership saved = ownershipRepository.save(ownership);
        updateStepState(app, "business-ownership", !isDraft);
        return mapper.toOwnershipDto(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public BusinessRepresentativeDto getRepresentative(Long userId) {
        VerificationApplication app = contextService.getOrCreateForUser(userId);
        return mapper.toRepresentativeDto(representativeRepository.findByApplicationId(app.getId()).orElse(null));
    }

    @Override
    public BusinessRepresentativeDto saveRepresentative(Long userId, BusinessRepresentativeDto dto) {
        VerificationApplication app = prepareForEdit(userId);
        boolean isDraft = Boolean.TRUE.equals(dto.saveAsDraft());
        if (!isDraft) {
            requireNonBlank(dto.fullName(), "Representative full name is required.");
            requireNonBlank(dto.email(), "Representative email is required.");
            requireNonBlank(dto.phoneNumber(), "Representative phone number is required.");
            requireNonBlank(dto.identityDocumentType(), "Identity document type is required.");
            requireNonBlank(dto.identityDocumentNumber(), "Identity document number is required.");
        }

        BusinessRepresentative rep = representativeRepository.findByApplicationId(app.getId())
            .orElseGet(() -> {
                BusinessRepresentative created = new BusinessRepresentative();
                created.setApplication(app);
                return created;
            });
        rep.setSameAsProfile(dto.sameAsProfile());
        rep.setFullName(trimOrNull(dto.fullName()));
        rep.setJobTitle(trimOrNull(dto.jobTitle()));
        rep.setEmail(trimOrNull(dto.email()));
        rep.setPhoneNumber(trimOrNull(dto.phoneNumber()));
        rep.setDateOfBirth(dto.dateOfBirth());
        rep.setNationality(trimOrNull(dto.nationality()));
        rep.setCountry(trimOrNull(dto.country()));
        rep.setStreetAddress(trimOrNull(dto.streetAddress()));
        rep.setCity(trimOrNull(dto.city()));
        rep.setPostalCode(trimOrNull(dto.postalCode()));
        rep.setIdentityDocumentType(trimOrNull(dto.identityDocumentType()));
        rep.setIdentityDocumentNumber(trimOrNull(dto.identityDocumentNumber()));
        rep.setIdentityExpiryDate(dto.identityExpiryDate());

        BusinessRepresentative saved = representativeRepository.save(rep);
        updateStepState(app, "business-representative", !isDraft);
        return mapper.toRepresentativeDto(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public List<BusinessLocationDto> getLocations(Long userId) {
        VerificationApplication app = contextService.getOrCreateForUser(userId);
        return locationRepository.findByApplicationIdOrderByPrimaryLocationDescIdAsc(app.getId())
            .stream()
            .map(mapper::toLocationDto)
            .toList();
    }

    @Override
    public BusinessLocationDto createLocation(Long userId, BusinessLocationDto dto) {
        VerificationApplication app = prepareForEdit(userId);
        BusinessLocation location = new BusinessLocation();
        location.setApplication(app);
        applyLocationFields(location, dto, app.getId());
        BusinessLocation saved = locationRepository.save(location);
        updateStepState(app, "additional-verification", false);
        return mapper.toLocationDto(saved);
    }

    @Override
    public BusinessLocationDto updateLocation(Long userId, Long locationId, BusinessLocationDto dto) {
        VerificationApplication app = prepareForEdit(userId);
        BusinessLocation location = locationRepository.findByIdAndApplicationId(locationId, app.getId())
            .orElseThrow(() -> new ResourceNotFoundException("Business location not found."));
        applyLocationFields(location, dto, app.getId());
        BusinessLocation saved = locationRepository.save(location);
        return mapper.toLocationDto(saved);
    }

    @Override
    public void deleteLocation(Long userId, Long locationId) {
        VerificationApplication app = prepareForEdit(userId);
        BusinessLocation location = locationRepository.findByIdAndApplicationId(locationId, app.getId())
            .orElseThrow(() -> new ResourceNotFoundException("Business location not found."));
        locationRepository.delete(location);
    }

    @Override
    @Transactional(readOnly = true)
    public ListingDetailsDto getListingDetails(Long userId) {
        VerificationApplication app = contextService.getOrCreateForUser(userId);
        return mapper.toListingDetailsDto(listingDetailsRepository.findByApplicationId(app.getId()).orElse(null));
    }

    @Override
    public ListingDetailsDto saveListingDetails(Long userId, ListingDetailsDto dto) {
        VerificationApplication app = prepareForEdit(userId);
        boolean isDraft = Boolean.TRUE.equals(dto.saveAsDraft());
        ListingDetails listing = listingDetailsRepository.findByApplicationId(app.getId())
            .orElseGet(() -> {
                ListingDetails created = new ListingDetails();
                created.setApplication(app);
                return created;
            });
        listing.setListingTitle(trimOrNull(dto.listingTitle()));
        listing.setBusinessCategory(trimOrNull(dto.businessCategory()));
        listing.setSummaryDescription(trimOrNull(dto.summaryDescription()));
        listing.setOfferingsCsv(trimOrNull(dto.offeringsCsv()));
        listing.setGuestCapacity(dto.guestCapacity());
        listing.setOperatingHours(trimOrNull(dto.operatingHours()));
        listing.setWebsiteUrl(trimOrNull(dto.websiteUrl()));

        ListingDetails saved = listingDetailsRepository.save(listing);
        updateStepState(app, "listing-details", !isDraft);
        return mapper.toListingDetailsDto(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public AccountDetailsDto getAccountDetails(Long userId) {
        VerificationApplication app = contextService.getOrCreateForUser(userId);
        return mapper.toAccountDetailsDto(accountDetailsRepository.findByApplicationId(app.getId()).orElse(null));
    }

    @Override
    public AccountDetailsDto saveAccountDetails(Long userId, AccountDetailsDto dto) {
        VerificationApplication app = prepareForEdit(userId);
        boolean isDraft = Boolean.TRUE.equals(dto.saveAsDraft());
        AccountDetails account = accountDetailsRepository.findByApplicationId(app.getId())
            .orElseGet(() -> {
                AccountDetails created = new AccountDetails();
                created.setApplication(app);
                return created;
            });
        account.setSettlementCurrency(hasText(dto.settlementCurrency()) ? dto.settlementCurrency().trim() : "INR");
        account.setBankName(trimOrNull(dto.bankName()));
        account.setAccountHolderName(trimOrNull(dto.accountHolderName()));
        account.setAccountNumberOrIban(trimOrNull(dto.accountNumberOrIban()));
        account.setRoutingOrIfscCode(trimOrNull(dto.routingOrIfscCode()));
        account.setPaymentTerms(trimOrNull(dto.paymentTerms()));
        account.setCancellationPolicy(trimOrNull(dto.cancellationPolicy()));
        account.setMinimumBookingNotice(trimOrNull(dto.minimumBookingNotice()));
        account.setTradingTermsAccepted(dto.tradingTermsAccepted());

        AccountDetails saved = accountDetailsRepository.save(account);
        updateStepState(app, "account-details", !isDraft);
        return mapper.toAccountDetailsDto(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public BusinessPresentationDto getPresentation(Long userId) {
        VerificationApplication app = contextService.getOrCreateForUser(userId);
        BusinessStory story = storyRepository.findByApplicationId(app.getId()).orElse(null);
        List<BusinessCertificate> certificates = certificateRepository.findByApplicationIdOrderByIdAsc(app.getId());
        return mapper.toPresentationDto(story, certificates);
    }

    @Override
    public BusinessPresentationDto savePresentation(Long userId, BusinessPresentationDto dto) {
        VerificationApplication app = prepareForEdit(userId);
        boolean isDraft = Boolean.TRUE.equals(dto.saveAsDraft());

        BusinessStory story = storyRepository.findByApplicationId(app.getId())
            .orElseGet(() -> {
                BusinessStory created = new BusinessStory();
                created.setApplication(app);
                return created;
            });
        story.setHeadline(trimOrNull(dto.headline()));
        story.setBrandStory(trimOrNull(dto.brandStory()));
        story.setHighlights(trimOrNull(dto.highlights()));
        BusinessStory savedStory = storyRepository.save(story);

        List<BusinessCertificate> existing = certificateRepository.findByApplicationIdOrderByIdAsc(app.getId());
        certificateRepository.deleteAll(existing);
        certificateRepository.flush();

        List<BusinessCertificateDto> certDtos = dto.certificates() == null ? List.of() : dto.certificates();
        List<BusinessCertificate> savedCertificates = certDtos.stream()
            .filter(c -> hasText(c.certificateName()) && hasText(c.issuingBody()))
            .map(c -> {
                BusinessCertificate entity = new BusinessCertificate();
                entity.setApplication(app);
                entity.setCertificateName(c.certificateName().trim());
                entity.setIssuingBody(c.issuingBody().trim());
                entity.setCertificateNumber(trimOrNull(c.certificateNumber()));
                entity.setIssueDate(c.issueDate());
                entity.setExpiryDate(c.expiryDate());
                return entity;
            })
            .toList();
        savedCertificates = certificateRepository.saveAll(savedCertificates);

        updateStepState(app, "stand-out", !isDraft);
        return mapper.toPresentationDto(savedStory, savedCertificates);
    }

    private VerificationApplication prepareForEdit(Long userId) {
        VerificationApplication app = contextService.getOrCreateForUser(userId);
        contextService.assertEditable(app);
        contextService.markInProgressIfDraftOrRejected(app);
        return app;
    }

    private void updateStepState(VerificationApplication app, String stepId, boolean markCompleted) {
        app.setCurrentStep(stepId);
        if (markCompleted) {
            app.getCompletedSteps().add(stepId);
        }
        applicationRepository.save(app);
    }

    private void applyLocationFields(BusinessLocation location, BusinessLocationDto dto, Long applicationId) {
        if (dto.primaryLocation()) {
            List<BusinessLocation> existing = locationRepository.findByApplicationIdOrderByPrimaryLocationDescIdAsc(applicationId);
            for (BusinessLocation item : existing) {
                if (item.isPrimaryLocation() && !item.getId().equals(location.getId())) {
                    item.setPrimaryLocation(false);
                }
            }
        }
        location.setLocationName(dto.locationName().trim());
        location.setLocationType(dto.locationType().trim());
        location.setCountry(dto.country().trim());
        location.setStateProvince(trimOrNull(dto.stateProvince()));
        location.setCity(dto.city().trim());
        location.setStreetAddress(dto.streetAddress().trim());
        location.setPostalCode(dto.postalCode().trim());
        location.setPhoneNumber(trimOrNull(dto.phoneNumber()));
        location.setPrimaryLocation(dto.primaryLocation());
    }

    private void requireNonBlank(String value, String message) {
        if (!hasText(value)) {
            throw new BadRequestException(message);
        }
    }

    private boolean hasText(String value) {
        return value != null && !value.trim().isEmpty();
    }

    private String trimOrNull(String value) {
        return hasText(value) ? value.trim() : null;
    }
}
