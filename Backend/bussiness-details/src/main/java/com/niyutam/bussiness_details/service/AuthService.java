package com.niyutam.bussiness_details.service;

import com.niyutam.bussiness_details.dto.AuthDtos.AuthResponse;
import com.niyutam.bussiness_details.dto.AuthDtos.LoginRequest;
import com.niyutam.bussiness_details.dto.AuthDtos.RegisterRequest;
import com.niyutam.bussiness_details.dto.AuthDtos.UserInfo;
import com.niyutam.bussiness_details.security.CustomUserDetails;

public interface AuthService {
    AuthResponse register(RegisterRequest request);
    AuthResponse login(LoginRequest request);
    UserInfo getCurrentUser(CustomUserDetails userDetails);
}
