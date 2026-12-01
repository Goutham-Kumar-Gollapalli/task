package com.niyutam.bussiness_details.controller;

import com.niyutam.bussiness_details.dto.VerificationDtos.ApplicationSummaryDto;
import com.niyutam.bussiness_details.dto.VerificationDtos.ProgressUpdateRequest;
import com.niyutam.bussiness_details.dto.VerificationDtos.SubmitApplicationRequest;
import com.niyutam.bussiness_details.dto.VerificationDtos.VerificationStatusDto;
import com.niyutam.bussiness_details.security.CustomUserDetails;
import com.niyutam.bussiness_details.service.VerificationService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/verification")
public class VerificationController {

    private final VerificationService verificationService;

    public VerificationController(VerificationService verificationService) {
        this.verificationService = verificationService;
    }

    @GetMapping("/status")
    public ResponseEntity<VerificationStatusDto> getStatus(
        @AuthenticationPrincipal CustomUserDetails currentUser
    ) {
        return ResponseEntity.ok(verificationService.getStatus(currentUser.getId()));
    }

    @PutMapping("/progress")
    public ResponseEntity<VerificationStatusDto> updateProgress(
        @AuthenticationPrincipal CustomUserDetails currentUser,
        @Valid @RequestBody ProgressUpdateRequest request
    ) {
        return ResponseEntity.ok(verificationService.updateProgress(currentUser.getId(), request));
    }

    @GetMapping("/summary")
    public ResponseEntity<ApplicationSummaryDto> getSummary(
        @AuthenticationPrincipal CustomUserDetails currentUser
    ) {
        return ResponseEntity.ok(verificationService.getSummary(currentUser.getId()));
    }

    @PostMapping("/submit")
    public ResponseEntity<ApplicationSummaryDto> submitApplication(
        @AuthenticationPrincipal CustomUserDetails currentUser,
        @Valid @RequestBody SubmitApplicationRequest request
    ) {
        return ResponseEntity.ok(verificationService.submitApplication(currentUser.getId(), request));
    }
}
