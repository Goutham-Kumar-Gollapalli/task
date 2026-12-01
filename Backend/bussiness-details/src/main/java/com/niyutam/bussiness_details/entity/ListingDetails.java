package com.niyutam.bussiness_details.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "listing_details")
public class ListingDetails extends AuditableEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "application_id", nullable = false, unique = true)
    private VerificationApplication application;

    @Column(name = "listing_title", length = 180)
    private String listingTitle;

    @Column(name = "business_category", length = 120)
    private String businessCategory;

    @Column(name = "summary_description", length = 2000)
    private String summaryDescription;

    @Column(name = "offerings_csv", length = 1000)
    private String offeringsCsv;

    @Column(name = "guest_capacity")
    private Integer guestCapacity;

    @Column(name = "operating_hours", length = 180)
    private String operatingHours;

    @Column(name = "website_url", length = 255)
    private String websiteUrl;

    public Long getId() {
        return id;
    }

    public VerificationApplication getApplication() {
        return application;
    }

    public void setApplication(VerificationApplication application) {
        this.application = application;
    }

    public String getListingTitle() {
        return listingTitle;
    }

    public void setListingTitle(String listingTitle) {
        this.listingTitle = listingTitle;
    }

    public String getBusinessCategory() {
        return businessCategory;
    }

    public void setBusinessCategory(String businessCategory) {
        this.businessCategory = businessCategory;
    }

    public String getSummaryDescription() {
        return summaryDescription;
    }

    public void setSummaryDescription(String summaryDescription) {
        this.summaryDescription = summaryDescription;
    }

    public String getOfferingsCsv() {
        return offeringsCsv;
    }

    public void setOfferingsCsv(String offeringsCsv) {
        this.offeringsCsv = offeringsCsv;
    }

    public Integer getGuestCapacity() {
        return guestCapacity;
    }

    public void setGuestCapacity(Integer guestCapacity) {
        this.guestCapacity = guestCapacity;
    }

    public String getOperatingHours() {
        return operatingHours;
    }

    public void setOperatingHours(String operatingHours) {
        this.operatingHours = operatingHours;
    }

    public String getWebsiteUrl() {
        return websiteUrl;
    }

    public void setWebsiteUrl(String websiteUrl) {
        this.websiteUrl = websiteUrl;
    }
}
