package com.niyutam.bussiness_details.repository;

import com.niyutam.bussiness_details.entity.BusinessOwnership;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface BusinessOwnershipRepository extends JpaRepository<BusinessOwnership, Long> {
    Optional<BusinessOwnership> findByApplicationId(Long applicationId);
}
