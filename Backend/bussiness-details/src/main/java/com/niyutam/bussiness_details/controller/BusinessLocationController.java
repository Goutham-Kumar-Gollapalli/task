package com.niyutam.bussiness_details.controller;

import com.niyutam.bussiness_details.dto.BusinessLocationDto;
import com.niyutam.bussiness_details.security.CustomUserDetails;
import com.niyutam.bussiness_details.service.BusinessRegistrationService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/business/locations")
public class BusinessLocationController {

    private final BusinessRegistrationService registrationService;

    public BusinessLocationController(BusinessRegistrationService registrationService) {
        this.registrationService = registrationService;
    }

    @GetMapping
    public ResponseEntity<List<BusinessLocationDto>> getLocations(
        @AuthenticationPrincipal CustomUserDetails currentUser
    ) {
        return ResponseEntity.ok(registrationService.getLocations(currentUser.getId()));
    }

    @PostMapping
    public ResponseEntity<BusinessLocationDto> createLocation(
        @AuthenticationPrincipal CustomUserDetails currentUser,
        @Valid @RequestBody BusinessLocationDto dto
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(registrationService.createLocation(currentUser.getId(), dto));
    }

    @PutMapping("/{id}")
    public ResponseEntity<BusinessLocationDto> updateLocation(
        @AuthenticationPrincipal CustomUserDetails currentUser,
        @PathVariable Long id,
        @Valid @RequestBody BusinessLocationDto dto
    ) {
        return ResponseEntity.ok(registrationService.updateLocation(currentUser.getId(), id, dto));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteLocation(
        @AuthenticationPrincipal CustomUserDetails currentUser,
        @PathVariable Long id
    ) {
        registrationService.deleteLocation(currentUser.getId(), id);
        return ResponseEntity.noContent().build();
    }
}
