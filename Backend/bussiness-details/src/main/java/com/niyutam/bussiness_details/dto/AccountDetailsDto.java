package com.niyutam.bussiness_details.dto;

import jakarta.validation.constraints.Size;

public record AccountDetailsDto(
    @Size(max = 15)
    String settlementCurrency,

    @Size(max = 150)
    String bankName,

    @Size(max = 150)
    String accountHolderName,

    @Size(max = 80)
    String accountNumberOrIban,

    @Size(max = 40)
    String routingOrIfscCode,

    @Size(max = 120)
    String paymentTerms,

    @Size(max = 1000)
    String cancellationPolicy,

    @Size(max = 100)
    String minimumBookingNotice,

    boolean tradingTermsAccepted,

    Boolean saveAsDraft
) {}
