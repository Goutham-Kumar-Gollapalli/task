package com.niyutam.bussiness_details.repository;

import com.niyutam.bussiness_details.entity.BusinessDetails;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface BusinessDetailsRepository extends JpaRepository<BusinessDetails, Long> {
    Optional<BusinessDetails> findByApplicationId(Long applicationId);
}
