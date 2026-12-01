package com.niyutam.bussiness_details.repository;

import com.niyutam.bussiness_details.entity.BusinessCertificate;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface BusinessCertificateRepository extends JpaRepository<BusinessCertificate, Long> {
    List<BusinessCertificate> findByApplicationIdOrderByIdAsc(Long applicationId);
    Optional<BusinessCertificate> findByIdAndApplicationId(Long id, Long applicationId);
}
