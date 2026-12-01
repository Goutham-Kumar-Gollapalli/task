package com.niyutam.bussiness_details.repository;

import com.niyutam.bussiness_details.entity.BusinessLocation;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface BusinessLocationRepository extends JpaRepository<BusinessLocation, Long> {
    List<BusinessLocation> findByApplicationIdOrderByPrimaryLocationDescIdAsc(Long applicationId);
    Optional<BusinessLocation> findByIdAndApplicationId(Long id, Long applicationId);
}
