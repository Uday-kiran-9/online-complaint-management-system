package com.example.demo.config;

import com.example.demo.user.Role;
import com.example.demo.user.User;
import com.example.demo.user.repository.UserRepository;
import java.util.Locale;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.env.Environment;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class AdminAccountInitializer implements ApplicationRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final Environment environment;

    public AdminAccountInitializer(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            Environment environment
    ) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.environment = environment;
    }

    @Override
    public void run(ApplicationArguments args) {
        String email = environment.getProperty("ADMIN_EMAIL");
        String password = environment.getProperty("ADMIN_PASSWORD");

        if ((email == null || email.isBlank())
                && (password == null || password.isBlank())) {
            return;
        }

        if (email == null || email.isBlank()
                || password == null || password.isBlank()) {
            throw new IllegalStateException(
                    "Set both ADMIN_EMAIL and ADMIN_PASSWORD to create the initial admin"
            );
        }

        if (password.length() < 12) {
            throw new IllegalStateException(
                    "ADMIN_PASSWORD must have at least 12 characters"
            );
        }

        boolean adminAlreadyExists = !userRepository
                .findByRoleOrderByFullNameAsc(Role.ADMIN)
                .isEmpty();

        if (adminAlreadyExists) {
            return;
        }

        String normalizedEmail = email.trim().toLowerCase(Locale.ROOT);

        if (userRepository.existsByEmail(normalizedEmail)) {
            throw new IllegalStateException(
                    "ADMIN_EMAIL already belongs to a non-admin account"
            );
        }

        User admin = new User(
                "System Administrator",
                normalizedEmail,
                passwordEncoder.encode(password),
                Role.ADMIN
        );

        userRepository.save(admin);
    }
}