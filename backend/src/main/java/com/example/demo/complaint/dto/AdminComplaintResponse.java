package com.example.demo.complaint.dto;

import java.time.LocalDateTime;

public record AdminComplaintResponse(
        Long id,
        String trackingNumber,
        String title,
        String description,
        String category,
        String status,
        LocalDateTime submittedAt,
        LocalDateTime updatedAt,
        String citizenName,
        String citizenEmail,
        Long assignedOfficerId,
        String assignedOfficerName,
        String department
) {
}