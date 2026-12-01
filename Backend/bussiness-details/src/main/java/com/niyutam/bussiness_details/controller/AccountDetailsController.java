package com.niyutam.bussiness_details.controller;

import com.niyutam.bussiness_details.dto.AccountDetailsDto;
import com.niyutam.bussiness_details.security.CustomUserDetails;
import com.niyutam.bussiness_details.service.BusinessRegistrationService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/business/account-details")
public class AccountDetailsController {

    private final BusinessRegistrationService registrationService;

    public AccountDetailsController(BusinessRegistrationService registrationService) {
        this.registrationService = registrationService;
    }

    @GetMapping
    public ResponseEntity<AccountDetailsDto> getAccountDetails(
        @AuthenticationPrincipal CustomUserDetails currentUser
    ) {
        return ResponseEntity.ok(registrationService.getAccountDetails(currentUser.getId()));
    }

    @PutMapping
    public ResponseEntity<AccountDetailsDto> saveAccountDetails(
        @AuthenticationPrincipal CustomUserDetails currentUser,
        @Valid @RequestBody AccountDetailsDto dto
    ) {
        return ResponseEntity.ok(registrationService.saveAccountDetails(currentUser.getId(), dto));
    }
}
