package com.niyutam.bussiness_details.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "business_stories")
public class BusinessStory extends AuditableEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "application_id", nullable = false, unique = true)
    private VerificationApplication application;

    @Column(length = 180)
    private String headline;

    @Column(name = "brand_story", length = 3000)
    private String brandStory;

    @Column(length = 1000)
    private String highlights;

    public Long getId() {
        return id;
    }

    public VerificationApplication getApplication() {
        return application;
    }

    public void setApplication(VerificationApplication application) {
        this.application = application;
    }

    public String getHeadline() {
        return headline;
    }

    public void setHeadline(String headline) {
        this.headline = headline;
    }

    public String getBrandStory() {
        return brandStory;
    }

    public void setBrandStory(String brandStory) {
        this.brandStory = brandStory;
    }

    public String getHighlights() {
        return highlights;
    }

    public void setHighlights(String highlights) {
        this.highlights = highlights;
    }
}
