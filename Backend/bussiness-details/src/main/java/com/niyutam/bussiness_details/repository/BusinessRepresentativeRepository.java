package com.niyutam.bussiness_details.repository;

import com.niyutam.bussiness_details.entity.BusinessRepresentative;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface BusinessRepresentativeRepository extends JpaRepository<BusinessRepresentative, Long> {
    Optional<BusinessRepresentative> findByApplicationId(Long applicationId);
}
