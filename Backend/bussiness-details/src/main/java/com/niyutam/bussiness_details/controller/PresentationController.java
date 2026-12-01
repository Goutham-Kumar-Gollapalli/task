package com.niyutam.bussiness_details.controller;

import com.niyutam.bussiness_details.dto.BusinessPresentationDto;
import com.niyutam.bussiness_details.security.CustomUserDetails;
import com.niyutam.bussiness_details.service.BusinessRegistrationService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/business/presentation")
public class PresentationController {

    private final BusinessRegistrationService registrationService;

    public PresentationController(BusinessRegistrationService registrationService) {
        this.registrationService = registrationService;
    }

    @GetMapping
    public ResponseEntity<BusinessPresentationDto> getPresentation(
        @AuthenticationPrincipal CustomUserDetails currentUser
    ) {
        return ResponseEntity.ok(registrationService.getPresentation(currentUser.getId()));
    }

    @PutMapping
    public ResponseEntity<BusinessPresentationDto> savePresentation(
        @AuthenticationPrincipal CustomUserDetails currentUser,
        @Valid @RequestBody BusinessPresentationDto dto
    ) {
        return ResponseEntity.ok(registrationService.savePresentation(currentUser.getId(), dto));
    }
}
