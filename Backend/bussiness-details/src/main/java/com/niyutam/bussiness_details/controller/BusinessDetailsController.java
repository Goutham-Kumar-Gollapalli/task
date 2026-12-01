package com.niyutam.bussiness_details.controller;

import com.niyutam.bussiness_details.dto.BusinessDetailsDto;
import com.niyutam.bussiness_details.security.CustomUserDetails;
import com.niyutam.bussiness_details.service.BusinessRegistrationService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/business/details")
public class BusinessDetailsController {

    private final BusinessRegistrationService registrationService;

    public BusinessDetailsController(BusinessRegistrationService registrationService) {
        this.registrationService = registrationService;
    }

    @GetMapping
    public ResponseEntity<BusinessDetailsDto> getDetails(@AuthenticationPrincipal CustomUserDetails currentUser) {
        return ResponseEntity.ok(registrationService.getBusinessDetails(currentUser.getId()));
    }

    @PostMapping
    public ResponseEntity<BusinessDetailsDto> createOrUpdateDetails(
        @AuthenticationPrincipal CustomUserDetails currentUser,
        @Valid @RequestBody BusinessDetailsDto dto
    ) {
        return ResponseEntity.ok(registrationService.saveBusinessDetails(currentUser.getId(), dto));
    }

    @PutMapping
    public ResponseEntity<BusinessDetailsDto> updateDetails(
        @AuthenticationPrincipal CustomUserDetails currentUser,
        @Valid @RequestBody BusinessDetailsDto dto
    ) {
        return ResponseEntity.ok(registrationService.saveBusinessDetails(currentUser.getId(), dto));
    }
}
