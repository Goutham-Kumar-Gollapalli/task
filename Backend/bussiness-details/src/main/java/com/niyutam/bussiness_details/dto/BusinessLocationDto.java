package com.niyutam.bussiness_details.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record BusinessLocationDto(
    Long id,

    @NotBlank(message = "Location name is required.")
    @Size(max = 150)
    String locationName,

    @NotBlank(message = "Location type is required.")
    @Size(max = 60)
    String locationType,

    @NotBlank(message = "Country is required.")
    @Size(max = 100)
    String country,

    @Size(max = 120)
    String stateProvince,

    @NotBlank(message = "City is required.")
    @Size(max = 120)
    String city,

    @NotBlank(message = "Street address is required.")
    @Size(max = 255)
    String streetAddress,

    @NotBlank(message = "Postal code is required.")
    @Size(max = 30)
    String postalCode,

    @Pattern(regexp = "^$|^[+0-9()\\s-]{7,25}$", message = "Please enter a valid phone number.")
    String phoneNumber,

    boolean primaryLocation
) {}
