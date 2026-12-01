package com.niyutam.bussiness_details.controller;

import com.niyutam.bussiness_details.dto.BusinessOwnershipDto;
import com.niyutam.bussiness_details.security.CustomUserDetails;
import com.niyutam.bussiness_details.service.BusinessRegistrationService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/business/ownership")
public class BusinessOwnershipController {

    private final BusinessRegistrationService registrationService;

    public BusinessOwnershipController(BusinessRegistrationService registrationService) {
        this.registrationService = registrationService;
    }

    @GetMapping
    public ResponseEntity<BusinessOwnershipDto> getOwnership(@AuthenticationPrincipal CustomUserDetails currentUser) {
        return ResponseEntity.ok(registrationService.getOwnership(currentUser.getId()));
    }

    @PutMapping
    public ResponseEntity<BusinessOwnershipDto> saveOwnership(
        @AuthenticationPrincipal CustomUserDetails currentUser,
        @Valid @RequestBody BusinessOwnershipDto dto
    ) {
        return ResponseEntity.ok(registrationService.saveOwnership(currentUser.getId(), dto));
    }
}
