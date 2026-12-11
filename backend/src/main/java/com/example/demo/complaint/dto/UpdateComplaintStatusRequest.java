package com.example.demo.complaint.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public record UpdateComplaintStatusRequest(
        @NotBlank
        @Pattern(regexp = "IN_PROGRESS|RESOLVED|REJECTED")
        String status
) {
}