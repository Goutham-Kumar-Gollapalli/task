package com.niyutam.bussiness_details.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Past;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public record BusinessOwnershipDto(
    @Size(max = 180, message = "Legal entity name must not exceed 180 characters.")
    String legalEntityName,

    @Size(max = 180, message = "Trading name must not exceed 180 characters.")
    String tradingName,

    @Size(max = 100, message = "Entity type must not exceed 100 characters.")
    String entityType,

    LocalDate incorporationDate,

    @Size(max = 100, message = "Ownership structure must not exceed 100 characters.")
    String ownershipStructure,

    @Size(max = 100, message = "Tax identification number must not exceed 100 characters.")
    String taxIdentificationNumber,

    List<@Valid BeneficialOwnerDto> beneficialOwners,

    Boolean saveAsDraft
) {
    public record BeneficialOwnerDto(
        Long id,

        @NotBlank(message = "Owner full name is required.")
        @Size(max = 150, message = "Full name must not exceed 150 characters.")
        String fullName,

        @Size(max = 120, message = "Role or title must not exceed 120 characters.")
        String roleOrTitle,

        @DecimalMin(value = "0.01", message = "Ownership percentage must be greater than 0.")
        @DecimalMax(value = "100.00", message = "Ownership percentage cannot exceed 100%.")
        BigDecimal ownershipPercentage,

        @Past(message = "Date of birth must be in the past.")
        LocalDate dateOfBirth,

        @Size(max = 100)
        String nationality,

        @Email(message = "Please enter a valid owner email address.")
        @Size(max = 180)
        String email,

        @Size(max = 80)
        String idDocumentType,

        @Size(max = 100)
        String idDocumentNumber
    ) {}
}
