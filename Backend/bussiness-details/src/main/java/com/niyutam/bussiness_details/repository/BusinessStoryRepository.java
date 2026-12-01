package com.niyutam.bussiness_details.repository;

import com.niyutam.bussiness_details.entity.BusinessStory;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface BusinessStoryRepository extends JpaRepository<BusinessStory, Long> {
    Optional<BusinessStory> findByApplicationId(Long applicationId);
}
