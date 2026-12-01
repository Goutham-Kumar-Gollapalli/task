package com.niyutam.bussiness_details.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Past;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;

public record BusinessRepresentativeDto(
    boolean sameAsProfile,

    @Size(max = 150)
    String fullName,

    @Size(max = 120)
    String jobTitle,

    @Email(message = "Please enter a valid email address.")
    @Size(max = 180)
    String email,

    @Pattern(regexp = "^$|^[+0-9()\\s-]{7,25}$", message = "Please enter a valid phone number.")
    String phoneNumber,

    @Past(message = "Date of birth must be in the past.")
    LocalDate dateOfBirth,

    @Size(max = 100)
    String nationality,

    @Size(max = 100)
    String country,

    @Size(max = 255)
    String streetAddress,

    @Size(max = 120)
    String city,

    @Size(max = 30)
    String postalCode,

    @Size(max = 80)
    String identityDocumentType,

    @Size(max = 100)
    String identityDocumentNumber,

    LocalDate identityExpiryDate,

    Boolean saveAsDraft
) {}
