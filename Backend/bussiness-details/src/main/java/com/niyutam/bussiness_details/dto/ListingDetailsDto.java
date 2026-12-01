package com.niyutam.bussiness_details.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Size;

public record ListingDetailsDto(
    @Size(max = 180, message = "Listing title must not exceed 180 characters.")
    String listingTitle,

    @Size(max = 120, message = "Business category must not exceed 120 characters.")
    String businessCategory,

    @Size(max = 2000, message = "Description must not exceed 2000 characters.")
    String summaryDescription,

    @Size(max = 1000, message = "Offerings list must not exceed 1000 characters.")
    String offeringsCsv,

    @Min(value = 1, message = "Capacity must be at least 1.")
    Integer guestCapacity,

    @Size(max = 180, message = "Operating hours must not exceed 180 characters.")
    String operatingHours,

    @Size(max = 255, message = "Website URL must not exceed 255 characters.")
    String websiteUrl,

    Boolean saveAsDraft
) {}
