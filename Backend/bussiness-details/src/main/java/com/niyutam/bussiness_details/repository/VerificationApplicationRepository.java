package com.niyutam.bussiness_details.repository;

import com.niyutam.bussiness_details.entity.VerificationApplication;
import com.niyutam.bussiness_details.enums.ApplicationStatus;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface VerificationApplicationRepository extends JpaRepository<VerificationApplication, Long> {
    Optional<VerificationApplication> findByUserId(Long userId);
    Page<VerificationApplication> findByStatus(ApplicationStatus status, Pageable pageable);
    Page<VerificationApplication> findByStatusNot(ApplicationStatus status, Pageable pageable);
}
