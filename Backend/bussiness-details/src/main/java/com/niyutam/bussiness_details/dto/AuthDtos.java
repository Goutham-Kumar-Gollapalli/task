package com.niyutam.bussiness_details.dto;

import com.niyutam.bussiness_details.enums.Role;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public final class AuthDtos {

    private AuthDtos() {}

    public record RegisterRequest(
        @NotBlank(message = "Full name is required.")
        @Size(max = 120, message = "Full name must not exceed 120 characters.")
        String fullName,

        @NotBlank(message = "Email is required.")
        @Email(message = "Please enter a valid email address.")
        @Size(max = 180, message = "Email must not exceed 180 characters.")
        String email,

        @NotBlank(message = "Password is required.")
        @Size(min = 8, max = 100, message = "Password must be between 8 and 100 characters.")
        String password
    ) {}

    public record LoginRequest(
        @NotBlank(message = "Email is required.")
        @Email(message = "Please enter a valid email address.")
        String email,

        @NotBlank(message = "Password is required.")
        String password
    ) {}

    public record UserInfo(
        Long id,
        String fullName,
        String email,
        Role role
    ) {}

    public record AuthResponse(
        String token,
        UserInfo user
    ) {}
}
