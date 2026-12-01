package com.niyutam.bussiness_details.service;

import com.niyutam.bussiness_details.dto.VerificationDtos.AdminApplicationListItemDto;
import com.niyutam.bussiness_details.dto.VerificationDtos.ApplicationSummaryDto;
import com.niyutam.bussiness_details.enums.ApplicationStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

public interface AdminVerificationService {
    Page<AdminApplicationListItemDto> listApplications(ApplicationStatus status, Pageable pageable);
    ApplicationSummaryDto getApplicationDetail(Long applicationId);
    ApplicationSummaryDto markUnderReview(Long applicationId, String adminEmail, String remarks);
    ApplicationSummaryDto approveApplication(Long applicationId, String adminEmail, String remarks);
    ApplicationSummaryDto rejectApplication(Long applicationId, String adminEmail, String remarks);
}
