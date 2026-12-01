package com.niyutam.bussiness_details.entity;

import jakarta.persistence.*;
import java.time.LocalDate;

@Entity
@Table(name = "business_representatives")
public class BusinessRepresentative extends AuditableEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "application_id", nullable = false, unique = true)
    private VerificationApplication application;

    @Column(name = "same_as_profile", nullable = false)
    private boolean sameAsProfile = false;

    @Column(name = "full_name", length = 150)
    private String fullName;

    @Column(name = "job_title", length = 120)
    private String jobTitle;

    @Column(length = 180)
    private String email;

    @Column(name = "phone_number", length = 40)
    private String phoneNumber;

    @Column(name = "date_of_birth")
    private LocalDate dateOfBirth;

    @Column(length = 100)
    private String nationality;

    @Column(length = 100)
    private String country;

    @Column(name = "street_address", length = 255)
    private String streetAddress;

    @Column(length = 120)
    private String city;

    @Column(name = "postal_code", length = 30)
    private String postalCode;

    @Column(name = "identity_document_type", length = 80)
    private String identityDocumentType;

    @Column(name = "identity_document_number", length = 100)
    private String identityDocumentNumber;

    @Column(name = "identity_expiry_date")
    private LocalDate identityExpiryDate;

    public Long getId() {
        return id;
    }

    public VerificationApplication getApplication() {
        return application;
    }

    public void setApplication(VerificationApplication application) {
        this.application = application;
    }

    public boolean isSameAsProfile() {
        return sameAsProfile;
    }

    public void setSameAsProfile(boolean sameAsProfile) {
        this.sameAsProfile = sameAsProfile;
    }

    public String getFullName() {
        return fullName;
    }

    public void setFullName(String fullName) {
        this.fullName = fullName;
    }

    public String getJobTitle() {
        return jobTitle;
    }

    public void setJobTitle(String jobTitle) {
        this.jobTitle = jobTitle;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getPhoneNumber() {
        return phoneNumber;
    }

    public void setPhoneNumber(String phoneNumber) {
        this.phoneNumber = phoneNumber;
    }

    public LocalDate getDateOfBirth() {
        return dateOfBirth;
    }

    public void setDateOfBirth(LocalDate dateOfBirth) {
        this.dateOfBirth = dateOfBirth;
    }

    public String getNationality() {
        return nationality;
    }

    public void setNationality(String nationality) {
        this.nationality = nationality;
    }

    public String getCountry() {
        return country;
    }

    public void setCountry(String country) {
        this.country = country;
    }

    public String getStreetAddress() {
        return streetAddress;
    }

    public void setStreetAddress(String streetAddress) {
        this.streetAddress = streetAddress;
    }

    public String getCity() {
        return city;
    }

    public void setCity(String city) {
        this.city = city;
    }

    public String getPostalCode() {
        return postalCode;
    }

    public void setPostalCode(String postalCode) {
        this.postalCode = postalCode;
    }

    public String getIdentityDocumentType() {
        return identityDocumentType;
    }

    public void setIdentityDocumentType(String identityDocumentType) {
        this.identityDocumentType = identityDocumentType;
    }

    public String getIdentityDocumentNumber() {
        return identityDocumentNumber;
    }

    public void setIdentityDocumentNumber(String identityDocumentNumber) {
        this.identityDocumentNumber = identityDocumentNumber;
    }

    public LocalDate getIdentityExpiryDate() {
        return identityExpiryDate;
    }

    public void setIdentityExpiryDate(LocalDate identityExpiryDate) {
        this.identityExpiryDate = identityExpiryDate;
    }
}
