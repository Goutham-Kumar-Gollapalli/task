package com.niyutam.bussiness_details.service.impl;

import com.niyutam.bussiness_details.dto.AuthDtos.AuthResponse;
import com.niyutam.bussiness_details.dto.AuthDtos.LoginRequest;
import com.niyutam.bussiness_details.dto.AuthDtos.RegisterRequest;
import com.niyutam.bussiness_details.dto.AuthDtos.UserInfo;
import com.niyutam.bussiness_details.entity.User;
import com.niyutam.bussiness_details.enums.Role;
import com.niyutam.bussiness_details.exception.BadRequestException;
import com.niyutam.bussiness_details.mapper.ApplicationMapper;
import com.niyutam.bussiness_details.repository.UserRepository;
import com.niyutam.bussiness_details.security.CustomUserDetails;
import com.niyutam.bussiness_details.security.JwtService;
import com.niyutam.bussiness_details.service.ApplicationContextService;
import com.niyutam.bussiness_details.service.AuthService;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthServiceImpl implements AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;
    private final ApplicationMapper mapper;
    private final ApplicationContextService applicationContextService;

    public AuthServiceImpl(
        UserRepository userRepository,
        PasswordEncoder passwordEncoder,
        AuthenticationManager authenticationManager,
        JwtService jwtService,
        ApplicationMapper mapper,
        ApplicationContextService applicationContextService
    ) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.authenticationManager = authenticationManager;
        this.jwtService = jwtService;
        this.mapper = mapper;
        this.applicationContextService = applicationContextService;
    }

    @Override
    @Transactional
    public AuthResponse register(RegisterRequest request) {
        String normalizedEmail = request.email().trim().toLowerCase();
        if (userRepository.existsByEmailIgnoreCase(normalizedEmail)) {
            throw new BadRequestException("An account with this email already exists.");
        }

        User user = new User();
        user.setFullName(request.fullName().trim());
        user.setEmail(normalizedEmail);
        user.setPasswordHash(passwordEncoder.encode(request.password()));
        user.setRole(Role.BUSINESS_USER);
        user.setEnabled(true);
        User saved = userRepository.save(user);

        applicationContextService.getOrCreateForUser(saved.getId());

        CustomUserDetails details = new CustomUserDetails(saved);
        String token = jwtService.generateToken(details);
        return new AuthResponse(token, mapper.toUserInfo(saved));
    }

    @Override
    public AuthResponse login(LoginRequest request) {
        Authentication auth = authenticationManager.authenticate(
            new UsernamePasswordAuthenticationToken(
                request.email().trim().toLowerCase(),
                request.password()
            )
        );
        CustomUserDetails details = (CustomUserDetails) auth.getPrincipal();
        String token = jwtService.generateToken(details);
        UserInfo userInfo = new UserInfo(
            details.getId(),
            details.getFullName(),
            details.getUsername(),
            details.getRole()
        );
        return new AuthResponse(token, userInfo);
    }

    @Override
    public UserInfo getCurrentUser(CustomUserDetails userDetails) {
        return new UserInfo(
            userDetails.getId(),
            userDetails.getFullName(),
            userDetails.getUsername(),
            userDetails.getRole()
        );
    }
}
