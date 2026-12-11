package com.example.demo.user.dto;

public record OfficerResponse(
        Long id,
        String fullName,
        String email,
        String department
) {
}
