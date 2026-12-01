package com.niyutam.bussiness_details.service;

import com.niyutam.bussiness_details.dto.VerificationDtos.ApplicationSummaryDto;
import com.niyutam.bussiness_details.dto.VerificationDtos.ProgressUpdateRequest;
import com.niyutam.bussiness_details.dto.VerificationDtos.SubmitApplicationRequest;
import com.niyutam.bussiness_details.dto.VerificationDtos.VerificationStatusDto;

public interface VerificationService {
    VerificationStatusDto getStatus(Long userId);
    VerificationStatusDto updateProgress(Long userId, ProgressUpdateRequest request);
    ApplicationSummaryDto getSummary(Long userId);
    ApplicationSummaryDto submitApplication(Long userId, SubmitApplicationRequest request);
}
