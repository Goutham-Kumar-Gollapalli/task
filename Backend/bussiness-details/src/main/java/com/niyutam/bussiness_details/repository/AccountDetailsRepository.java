package com.niyutam.bussiness_details.repository;

import com.niyutam.bussiness_details.entity.AccountDetails;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AccountDetailsRepository extends JpaRepository<AccountDetails, Long> {
    Optional<AccountDetails> findByApplicationId(Long applicationId);
}
