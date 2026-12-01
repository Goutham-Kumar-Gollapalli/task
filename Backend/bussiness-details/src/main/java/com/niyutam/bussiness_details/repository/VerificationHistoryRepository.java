package com.niyutam.bussiness_details.repository;

import com.niyutam.bussiness_details.entity.VerificationHistory;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface VerificationHistoryRepository extends JpaRepository<VerificationHistory, Long> {
    List<VerificationHistory> findByApplicationIdOrderByCreatedAtDesc(Long applicationId);
}
