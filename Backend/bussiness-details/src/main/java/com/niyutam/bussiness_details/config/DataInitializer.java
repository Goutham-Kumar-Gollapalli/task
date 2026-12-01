package com.niyutam.bussiness_details.config;

import com.niyutam.bussiness_details.entity.User;
import com.niyutam.bussiness_details.enums.Role;
import com.niyutam.bussiness_details.repository.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final boolean adminSeedEnabled;
    private final String adminEmail;
    private final String adminPassword;

    public DataInitializer(
        UserRepository userRepository,
        PasswordEncoder passwordEncoder,
        @Value("${app.seed.admin-enabled:false}") boolean adminSeedEnabled,
        @Value("${app.seed.admin-email:admin@niyutam.local}") String adminEmail,
        @Value("${app.seed.admin-password:}") String adminPassword
    ) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.adminSeedEnabled = adminSeedEnabled;
        this.adminEmail = adminEmail;
        this.adminPassword = adminPassword;
    }

    @Override
    public void run(String... args) {
        if (!adminSeedEnabled || adminPassword == null || adminPassword.isBlank()) {
            return;
        }
        String normalized = adminEmail.trim().toLowerCase();
        if (!userRepository.existsByEmailIgnoreCase(normalized)) {
            User admin = new User();
            admin.setFullName("Verification Administrator");
            admin.setEmail(normalized);
            admin.setPasswordHash(passwordEncoder.encode(adminPassword));
            admin.setRole(Role.ADMIN);
            admin.setEnabled(true);
            userRepository.save(admin);
        }
    }
}
