package com.niyutam.bussiness_details.dto;

import jakarta.validation.constraints.Size;

public record BusinessDetailsDto(
    @Size(max = 100, message = "Country/region must not exceed 100 characters.")
    String country,

    @Size(max = 100, message = "Business registration number must not exceed 100 characters.")
    String registrationNumber,

    @Size(max = 180, message = "Issuing authority must not exceed 180 characters.")
    String issuingAuthority,

    Boolean saveAsDraft
) {}
