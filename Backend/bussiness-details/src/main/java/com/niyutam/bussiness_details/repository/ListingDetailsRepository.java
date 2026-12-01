package com.niyutam.bussiness_details.repository;

import com.niyutam.bussiness_details.entity.ListingDetails;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ListingDetailsRepository extends JpaRepository<ListingDetails, Long> {
    Optional<ListingDetails> findByApplicationId(Long applicationId);
}
