package com.niyutam.bussiness_details.service;

import com.niyutam.bussiness_details.dto.*;
import java.util.List;

public interface BusinessRegistrationService {
    BusinessProfileDto getProfile(Long userId);
    BusinessProfileDto saveProfile(Long userId, BusinessProfileDto dto);

    BusinessDetailsDto getBusinessDetails(Long userId);
    BusinessDetailsDto saveBusinessDetails(Long userId, BusinessDetailsDto dto);

    BusinessOwnershipDto getOwnership(Long userId);
    BusinessOwnershipDto saveOwnership(Long userId, BusinessOwnershipDto dto);

    BusinessRepresentativeDto getRepresentative(Long userId);
    BusinessRepresentativeDto saveRepresentative(Long userId, BusinessRepresentativeDto dto);

    List<BusinessLocationDto> getLocations(Long userId);
    BusinessLocationDto createLocation(Long userId, BusinessLocationDto dto);
    BusinessLocationDto updateLocation(Long userId, Long locationId, BusinessLocationDto dto);
    void deleteLocation(Long userId, Long locationId);

    ListingDetailsDto getListingDetails(Long userId);
    ListingDetailsDto saveListingDetails(Long userId, ListingDetailsDto dto);

    AccountDetailsDto getAccountDetails(Long userId);
    AccountDetailsDto saveAccountDetails(Long userId, AccountDetailsDto dto);

    BusinessPresentationDto getPresentation(Long userId);
    BusinessPresentationDto savePresentation(Long userId, BusinessPresentationDto dto);
}
