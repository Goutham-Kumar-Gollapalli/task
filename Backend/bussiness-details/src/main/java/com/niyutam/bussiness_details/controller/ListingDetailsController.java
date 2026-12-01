package com.niyutam.bussiness_details.controller;

import com.niyutam.bussiness_details.dto.ListingDetailsDto;
import com.niyutam.bussiness_details.security.CustomUserDetails;
import com.niyutam.bussiness_details.service.BusinessRegistrationService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/business/listing-details")
public class ListingDetailsController {

    private final BusinessRegistrationService registrationService;

    public ListingDetailsController(BusinessRegistrationService registrationService) {
        this.registrationService = registrationService;
    }

    @GetMapping
    public ResponseEntity<ListingDetailsDto> getListingDetails(
        @AuthenticationPrincipal CustomUserDetails currentUser
    ) {
        return ResponseEntity.ok(registrationService.getListingDetails(currentUser.getId()));
    }

    @PutMapping
    public ResponseEntity<ListingDetailsDto> saveListingDetails(
        @AuthenticationPrincipal CustomUserDetails currentUser,
        @Valid @RequestBody ListingDetailsDto dto
    ) {
        return ResponseEntity.ok(registrationService.saveListingDetails(currentUser.getId(), dto));
    }
}
