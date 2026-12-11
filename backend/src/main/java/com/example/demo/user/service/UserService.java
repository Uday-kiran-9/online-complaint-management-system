package com.example.demo.user.service;

import com.example.demo.user.Role;
import com.example.demo.user.User;
import com.example.demo.user.dto.CreateOfficerRequest;
import com.example.demo.user.dto.OfficerResponse;
import com.example.demo.user.dto.RegisterRequest;
import com.example.demo.user.dto.UserResponse;
import com.example.demo.user.repository.UserRepository;
import java.util.List;
import java.util.Locale;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public UserService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder
    ) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public UserResponse register(RegisterRequest request) {
        String email = request.email().trim().toLowerCase(Locale.ROOT);

        if (userRepository.existsByEmail(email)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "An account with this email already exists"
            );
        }

        User user = new User(
                request.fullName().trim(),
                email,
                passwordEncoder.encode(request.password()),
                Role.CITIZEN
        );

        return toUserResponse(userRepository.save(user));
    }

    public OfficerResponse createOfficer(CreateOfficerRequest request) {
        String email = request.email().trim().toLowerCase(Locale.ROOT);

        if (userRepository.existsByEmail(email)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "An account with this email already exists"
            );
        }

        User officer = new User(
                request.fullName().trim(),
                email,
                passwordEncoder.encode(request.password()),
                Role.OFFICER
        );
        officer.setDepartment(request.department().trim());

        return toOfficerResponse(userRepository.save(officer));
    }

    public List<OfficerResponse> getOfficers() {
        return userRepository.findByRoleOrderByFullNameAsc(Role.OFFICER)
                .stream()
                .map(this::toOfficerResponse)
                .toList();
    }

    public UserResponse findByEmail(String email) {
        String normalizedEmail = email.trim().toLowerCase(Locale.ROOT);

        User user = userRepository.findByEmail(normalizedEmail)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Account not found"
                ));

        return toUserResponse(user);
    }

    private UserResponse toUserResponse(User user) {
        return new UserResponse(
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                user.getRole()
        );
    }

    private OfficerResponse toOfficerResponse(User user) {
        return new OfficerResponse(
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                user.getDepartment()
        );
    }
}