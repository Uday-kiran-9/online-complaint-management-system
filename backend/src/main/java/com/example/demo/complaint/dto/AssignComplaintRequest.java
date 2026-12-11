package com.example.demo.complaint.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

public record AssignComplaintRequest(
        @NotNull
        @Positive
        Long officerId
) {
}