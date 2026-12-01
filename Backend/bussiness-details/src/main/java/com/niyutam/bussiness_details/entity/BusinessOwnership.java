package com.niyutam.bussiness_details.entity;

import jakarta.persistence.*;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "business_ownerships")
public class BusinessOwnership extends AuditableEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "application_id", nullable = false, unique = true)
    private VerificationApplication application;

    @Column(name = "legal_entity_name", length = 180)
    private String legalEntityName;

    @Column(name = "trading_name", length = 180)
    private String tradingName;

    @Column(name = "entity_type", length = 100)
    private String entityType;

    @Column(name = "incorporation_date")
    private LocalDate incorporationDate;

    @Column(name = "ownership_structure", length = 100)
    private String ownershipStructure;

    @Column(name = "tax_identification_number", length = 100)
    private String taxIdentificationNumber;

    @OneToMany(mappedBy = "ownership", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("id ASC")
    private List<BeneficialOwner> beneficialOwners = new ArrayList<>();

    public Long getId() {
        return id;
    }

    public VerificationApplication getApplication() {
        return application;
    }

    public void setApplication(VerificationApplication application) {
        this.application = application;
    }

    public String getLegalEntityName() {
        return legalEntityName;
    }

    public void setLegalEntityName(String legalEntityName) {
        this.legalEntityName = legalEntityName;
    }

    public String getTradingName() {
        return tradingName;
    }

    public void setTradingName(String tradingName) {
        this.tradingName = tradingName;
    }

    public String getEntityType() {
        return entityType;
    }

    public void setEntityType(String entityType) {
        this.entityType = entityType;
    }

    public LocalDate getIncorporationDate() {
        return incorporationDate;
    }

    public void setIncorporationDate(LocalDate incorporationDate) {
        this.incorporationDate = incorporationDate;
    }

    public String getOwnershipStructure() {
        return ownershipStructure;
    }

    public void setOwnershipStructure(String ownershipStructure) {
        this.ownershipStructure = ownershipStructure;
    }

    public String getTaxIdentificationNumber() {
        return taxIdentificationNumber;
    }

    public void setTaxIdentificationNumber(String taxIdentificationNumber) {
        this.taxIdentificationNumber = taxIdentificationNumber;
    }

    public List<BeneficialOwner> getBeneficialOwners() {
        return beneficialOwners;
    }

    public void setBeneficialOwners(List<BeneficialOwner> beneficialOwners) {
        this.beneficialOwners = beneficialOwners;
    }
}
