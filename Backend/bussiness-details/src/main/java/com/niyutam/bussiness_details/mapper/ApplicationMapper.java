package com.niyutam.bussiness_details.mapper;

import com.niyutam.bussiness_details.dto.*;
import com.niyutam.bussiness_details.dto.AuthDtos.UserInfo;
import com.niyutam.bussiness_details.dto.BusinessOwnershipDto.BeneficialOwnerDto;
import com.niyutam.bussiness_details.dto.BusinessPresentationDto.BusinessCertificateDto;
import com.niyutam.bussiness_details.dto.VerificationDtos.ApplicationSummaryDto;
import com.niyutam.bussiness_details.dto.VerificationDtos.VerificationHistoryDto;
import com.niyutam.bussiness_details.dto.VerificationDtos.VerificationStatusDto;
import com.niyutam.bussiness_details.entity.*;
import java.util.LinkedHashSet;
import java.util.List;
import org.springframework.stereotype.Component;

@Component
public class ApplicationMapper {

    public UserInfo toUserInfo(User user) {
        return new UserInfo(user.getId(), user.getFullName(), user.getEmail(), user.getRole());
    }

    public BusinessProfileDto toProfileDto(BusinessProfile entity) {
        if (entity == null) {
            return new BusinessProfileDto("", "", "", "", "", null, "", "India", "", "", "", null);
        }
        return new BusinessProfileDto(
            entity.getFirstName(),
            entity.getLastName(),
            entity.getEmail(),
            entity.getPhoneNumber(),
            entity.getJobTitle(),
            entity.getDateOfBirth(),
            entity.getNationality(),
            entity.getCountry(),
            entity.getStreetAddress(),
            entity.getCity(),
            entity.getPostalCode(),
            null
        );
    }

    public BusinessDetailsDto toBusinessDetailsDto(BusinessDetails entity) {
        if (entity == null) {
            return new BusinessDetailsDto("India", "", "", null);
        }
        return new BusinessDetailsDto(
            entity.getCountry(),
            entity.getRegistrationNumber(),
            entity.getIssuingAuthority(),
            null
        );
    }

    public BusinessOwnershipDto toOwnershipDto(BusinessOwnership entity) {
        if (entity == null) {
            return new BusinessOwnershipDto("", "", "", null, "", "", List.of(), null);
        }
        List<BeneficialOwnerDto> owners = entity.getBeneficialOwners().stream()
            .map(o -> new BeneficialOwnerDto(
                o.getId(),
                o.getFullName(),
                o.getRoleOrTitle(),
                o.getOwnershipPercentage(),
                o.getDateOfBirth(),
                o.getNationality(),
                o.getEmail(),
                o.getIdDocumentType(),
                o.getIdDocumentNumber()
            ))
            .toList();
        return new BusinessOwnershipDto(
            entity.getLegalEntityName(),
            entity.getTradingName(),
            entity.getEntityType(),
            entity.getIncorporationDate(),
            entity.getOwnershipStructure(),
            entity.getTaxIdentificationNumber(),
            owners,
            null
        );
    }

    public BusinessRepresentativeDto toRepresentativeDto(BusinessRepresentative entity) {
        if (entity == null) {
            return new BusinessRepresentativeDto(
                false, "", "", "", "", null, "", "India", "", "", "", "", "", null, null
            );
        }
        return new BusinessRepresentativeDto(
            entity.isSameAsProfile(),
            entity.getFullName(),
            entity.getJobTitle(),
            entity.getEmail(),
            entity.getPhoneNumber(),
            entity.getDateOfBirth(),
            entity.getNationality(),
            entity.getCountry(),
            entity.getStreetAddress(),
            entity.getCity(),
            entity.getPostalCode(),
            entity.getIdentityDocumentType(),
            entity.getIdentityDocumentNumber(),
            entity.getIdentityExpiryDate(),
            null
        );
    }

    public BusinessLocationDto toLocationDto(BusinessLocation entity) {
        return new BusinessLocationDto(
            entity.getId(),
            entity.getLocationName(),
            entity.getLocationType(),
            entity.getCountry(),
            entity.getStateProvince(),
            entity.getCity(),
            entity.getStreetAddress(),
            entity.getPostalCode(),
            entity.getPhoneNumber(),
            entity.isPrimaryLocation()
        );
    }

    public DocumentDto toDocumentDto(BusinessDocument entity) {
        return new DocumentDto(
            entity.getId(),
            entity.getCategory(),
            entity.getOriginalFilename(),
            entity.getContentType(),
            entity.getFileSize(),
            entity.getNotes(),
            entity.getCreatedAt()
        );
    }

    public ListingDetailsDto toListingDetailsDto(ListingDetails entity) {
        if (entity == null) {
            return new ListingDetailsDto("", "", "", "", null, "", "", null);
        }
        return new ListingDetailsDto(
            entity.getListingTitle(),
            entity.getBusinessCategory(),
            entity.getSummaryDescription(),
            entity.getOfferingsCsv(),
            entity.getGuestCapacity(),
            entity.getOperatingHours(),
            entity.getWebsiteUrl(),
            null
        );
    }

    public AccountDetailsDto toAccountDetailsDto(AccountDetails entity) {
        if (entity == null) {
            return new AccountDetailsDto("INR", "", "", "", "", "", "", "", false, null);
        }
        return new AccountDetailsDto(
            entity.getSettlementCurrency(),
            entity.getBankName(),
            entity.getAccountHolderName(),
            entity.getAccountNumberOrIban(),
            entity.getRoutingOrIfscCode(),
            entity.getPaymentTerms(),
            entity.getCancellationPolicy(),
            entity.getMinimumBookingNotice(),
            entity.isTradingTermsAccepted(),
            null
        );
    }

    public BusinessPresentationDto toPresentationDto(
        BusinessStory story,
        List<BusinessCertificate> certificates
    ) {
        List<BusinessCertificateDto> certDtos = certificates.stream()
            .map(c -> new BusinessCertificateDto(
                c.getId(),
                c.getCertificateName(),
                c.getIssuingBody(),
                c.getCertificateNumber(),
                c.getIssueDate(),
                c.getExpiryDate()
            ))
            .toList();
        if (story == null) {
            return new BusinessPresentationDto("", "", "", certDtos, null);
        }
        return new BusinessPresentationDto(
            story.getHeadline(),
            story.getBrandStory(),
            story.getHighlights(),
            certDtos,
            null
        );
    }

    public VerificationStatusDto toVerificationStatusDto(VerificationApplication app) {
        return new VerificationStatusDto(
            app.getId(),
            app.getStatus(),
            app.getCurrentStep(),
            new LinkedHashSet<>(app.getCompletedSteps()),
            app.isTermsAccepted(),
            app.getDeclarationName(),
            app.getSubmittedAt(),
            app.getReviewedAt(),
            app.getReviewedByEmail(),
            app.getAdminRemarks(),
            app.getUpdatedAt()
        );
    }

    public VerificationHistoryDto toHistoryDto(VerificationHistory h) {
        return new VerificationHistoryDto(
            h.getId(),
            h.getFromStatus(),
            h.getToStatus(),
            h.getActorEmail(),
            h.getActorRole(),
            h.getRemarks(),
            h.getCreatedAt()
        );
    }

    public ApplicationSummaryDto toSummaryDto(
        VerificationApplication app,
        BusinessProfile profile,
        BusinessDetails details,
        BusinessOwnership ownership,
        BusinessRepresentative representative,
        List<BusinessLocation> locations,
        List<BusinessDocument> documents,
        ListingDetails listing,
        AccountDetails account,
        BusinessStory story,
        List<BusinessCertificate> certificates,
        List<VerificationHistory> history
    ) {
        return new ApplicationSummaryDto(
            toVerificationStatusDto(app),
            toUserInfo(app.getUser()),
            toProfileDto(profile),
            toBusinessDetailsDto(details),
            toOwnershipDto(ownership),
            toRepresentativeDto(representative),
            locations.stream().map(this::toLocationDto).toList(),
            documents.stream().map(this::toDocumentDto).toList(),
            toListingDetailsDto(listing),
            toAccountDetailsDto(account),
            toPresentationDto(story, certificates),
            history.stream().map(this::toHistoryDto).toList()
        );
    }
}
