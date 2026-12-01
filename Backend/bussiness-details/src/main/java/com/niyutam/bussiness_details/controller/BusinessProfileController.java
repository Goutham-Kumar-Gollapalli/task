package com.niyutam.bussiness_details.controller;

import com.niyutam.bussiness_details.dto.BusinessProfileDto;
import com.niyutam.bussiness_details.security.CustomUserDetails;
import com.niyutam.bussiness_details.service.BusinessRegistrationService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/business/profile")
public class BusinessProfileController {

    private final BusinessRegistrationService registrationService;

    public BusinessProfileController(BusinessRegistrationService registrationService) {
        this.registrationService = registrationService;
    }

    @GetMapping
    public ResponseEntity<BusinessProfileDto> getProfile(@AuthenticationPrincipal CustomUserDetails currentUser) {
        return ResponseEntity.ok(registrationService.getProfile(currentUser.getId()));
    }

    @PutMapping
    public ResponseEntity<BusinessProfileDto> saveProfile(
        @AuthenticationPrincipal CustomUserDetails currentUser,
        @Valid @RequestBody BusinessProfileDto dto
    ) {
        return ResponseEntity.ok(registrationService.saveProfile(currentUser.getId(), dto));
    }
}
