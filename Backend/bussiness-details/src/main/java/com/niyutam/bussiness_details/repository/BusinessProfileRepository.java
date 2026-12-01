package com.niyutam.bussiness_details.repository;

import com.niyutam.bussiness_details.entity.BusinessProfile;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface BusinessProfileRepository extends JpaRepository<BusinessProfile, Long> {
    Optional<BusinessProfile> findByApplicationId(Long applicationId);
}
