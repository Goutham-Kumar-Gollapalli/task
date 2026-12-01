package com.niyutam.bussiness_details.controller;

import com.niyutam.bussiness_details.dto.VerificationDtos.AdminApplicationListItemDto;
import com.niyutam.bussiness_details.dto.VerificationDtos.AdminDecisionRequest;
import com.niyutam.bussiness_details.dto.VerificationDtos.ApplicationSummaryDto;
import com.niyutam.bussiness_details.enums.ApplicationStatus;
import com.niyutam.bussiness_details.security.CustomUserDetails;
import com.niyutam.bussiness_details.service.AdminVerificationService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin/applications")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final AdminVerificationService adminService;

    public AdminController(AdminVerificationService adminService) {
        this.adminService = adminService;
    }

    @GetMapping
    public ResponseEntity<Page<AdminApplicationListItemDto>> listApplications(
        @RequestParam(value = "status", required = false) ApplicationStatus status,
        @PageableDefault(size = 20, sort = "updatedAt", direction = Sort.Direction.DESC) Pageable pageable
    ) {
        return ResponseEntity.ok(adminService.listApplications(status, pageable));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApplicationSummaryDto> getApplicationDetail(@PathVariable Long id) {
        return ResponseEntity.ok(adminService.getApplicationDetail(id));
    }

    @PostMapping("/{id}/review")
    public ResponseEntity<ApplicationSummaryDto> markUnderReview(
        @PathVariable Long id,
        @AuthenticationPrincipal CustomUserDetails admin,
        @Valid @RequestBody(required = false) AdminDecisionRequest request
    ) {
        String remarks = request == null ? null : request.remarks();
        return ResponseEntity.ok(adminService.markUnderReview(id, admin.getUsername(), remarks));
    }

    @PostMapping("/{id}/approve")
    public ResponseEntity<ApplicationSummaryDto> approveApplication(
        @PathVariable Long id,
        @AuthenticationPrincipal CustomUserDetails admin,
        @Valid @RequestBody(required = false) AdminDecisionRequest request
    ) {
        String remarks = request == null ? null : request.remarks();
        return ResponseEntity.ok(adminService.approveApplication(id, admin.getUsername(), remarks));
    }

    @PostMapping("/{id}/reject")
    public ResponseEntity<ApplicationSummaryDto> rejectApplication(
        @PathVariable Long id,
        @AuthenticationPrincipal CustomUserDetails admin,
        @Valid @RequestBody AdminDecisionRequest request
    ) {
        return ResponseEntity.ok(adminService.rejectApplication(id, admin.getUsername(), request.remarks()));
    }
}
