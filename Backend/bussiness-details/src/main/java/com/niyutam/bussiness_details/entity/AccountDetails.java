package com.niyutam.bussiness_details.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "account_details")
public class AccountDetails extends AuditableEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "application_id", nullable = false, unique = true)
    private VerificationApplication application;

    @Column(name = "settlement_currency", length = 15)
    private String settlementCurrency = "INR";

    @Column(name = "bank_name", length = 150)
    private String bankName;

    @Column(name = "account_holder_name", length = 150)
    private String accountHolderName;

    @Column(name = "account_number_or_iban", length = 80)
    private String accountNumberOrIban;

    @Column(name = "routing_or_ifsc_code", length = 40)
    private String routingOrIfscCode;

    @Column(name = "payment_terms", length = 120)
    private String paymentTerms;

    @Column(name = "cancellation_policy", length = 1000)
    private String cancellationPolicy;

    @Column(name = "minimum_booking_notice", length = 100)
    private String minimumBookingNotice;

    @Column(name = "trading_terms_accepted", nullable = false)
    private boolean tradingTermsAccepted = false;

    public Long getId() {
        return id;
    }

    public VerificationApplication getApplication() {
        return application;
    }

    public void setApplication(VerificationApplication application) {
        this.application = application;
    }

    public String getSettlementCurrency() {
        return settlementCurrency;
    }

    public void setSettlementCurrency(String settlementCurrency) {
        this.settlementCurrency = settlementCurrency;
    }

    public String getBankName() {
        return bankName;
    }

    public void setBankName(String bankName) {
        this.bankName = bankName;
    }

    public String getAccountHolderName() {
        return accountHolderName;
    }

    public void setAccountHolderName(String accountHolderName) {
        this.accountHolderName = accountHolderName;
    }

    public String getAccountNumberOrIban() {
        return accountNumberOrIban;
    }

    public void setAccountNumberOrIban(String accountNumberOrIban) {
        this.accountNumberOrIban = accountNumberOrIban;
    }

    public String getRoutingOrIfscCode() {
        return routingOrIfscCode;
    }

    public void setRoutingOrIfscCode(String routingOrIfscCode) {
        this.routingOrIfscCode = routingOrIfscCode;
    }

    public String getPaymentTerms() {
        return paymentTerms;
    }

    public void setPaymentTerms(String paymentTerms) {
        this.paymentTerms = paymentTerms;
    }

    public String getCancellationPolicy() {
        return cancellationPolicy;
    }

    public void setCancellationPolicy(String cancellationPolicy) {
        this.cancellationPolicy = cancellationPolicy;
    }

    public String getMinimumBookingNotice() {
        return minimumBookingNotice;
    }

    public void setMinimumBookingNotice(String minimumBookingNotice) {
        this.minimumBookingNotice = minimumBookingNotice;
    }

    public boolean isTradingTermsAccepted() {
        return tradingTermsAccepted;
    }

    public void setTradingTermsAccepted(boolean tradingTermsAccepted) {
        this.tradingTermsAccepted = tradingTermsAccepted;
    }
}
