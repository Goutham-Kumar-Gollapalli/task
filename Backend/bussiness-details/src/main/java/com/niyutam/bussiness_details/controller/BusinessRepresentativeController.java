package com.niyutam.bussiness_details.controller;

import com.niyutam.bussiness_details.dto.BusinessRepresentativeDto;
import com.niyutam.bussiness_details.security.CustomUserDetails;
import com.niyutam.bussiness_details.service.BusinessRegistrationService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/business/representative")
public class BusinessRepresentativeController {

    private final BusinessRegistrationService registrationService;

    public BusinessRepresentativeController(BusinessRegistrationService registrationService) {
        this.registrationService = registrationService;
    }

    @GetMapping
    public ResponseEntity<BusinessRepresentativeDto> getRepresentative(
        @AuthenticationPrincipal CustomUserDetails currentUser
    ) {
        return ResponseEntity.ok(registrationService.getRepresentative(currentUser.getId()));
    }

    @PutMapping
    public ResponseEntity<BusinessRepresentativeDto> saveRepresentative(
        @AuthenticationPrincipal CustomUserDetails currentUser,
        @Valid @RequestBody BusinessRepresentativeDto dto
    ) {
        return ResponseEntity.ok(registrationService.saveRepresentative(currentUser.getId(), dto));
    }
}
