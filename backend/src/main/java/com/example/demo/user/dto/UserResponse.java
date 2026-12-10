package com.example.demo.user.dto;

import com.example.demo.user.Role;

public record UserResponse(
        Long id,
        String fullName,
        String email,
        Role role
) {
}