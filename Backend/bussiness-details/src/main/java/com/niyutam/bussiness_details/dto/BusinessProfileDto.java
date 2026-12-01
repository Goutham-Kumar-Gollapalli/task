package com.niyutam.bussiness_details.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Past;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;

public record BusinessProfileDto(
    @Size(max = 100, message = "First name must not exceed 100 characters.")
    String firstName,

    @Size(max = 100, message = "Last name must not exceed 100 characters.")
    String lastName,

    @Email(message = "Please enter a valid email address.")
    @Size(max = 180, message = "Email must not exceed 180 characters.")
    String email,

    @Pattern(regexp = "^$|^[+0-9()\\s-]{7,25}$", message = "Please enter a valid phone number.")
    String phoneNumber,

    @Size(max = 120, message = "Job title must not exceed 120 characters.")
    String jobTitle,

    @Past(message = "Date of birth must be in the past.")
    LocalDate dateOfBirth,

    @Size(max = 100, message = "Nationality must not exceed 100 characters.")
    String nationality,

    @Size(max = 100, message = "Country must not exceed 100 characters.")
    String country,

    @Size(max = 255, message = "Street address must not exceed 255 characters.")
    String streetAddress,

    @Size(max = 120, message = "City must not exceed 120 characters.")
    String city,

    @Size(max = 30, message = "Postal code must not exceed 30 characters.")
    String postalCode,

    Boolean saveAsDraft
) {}
