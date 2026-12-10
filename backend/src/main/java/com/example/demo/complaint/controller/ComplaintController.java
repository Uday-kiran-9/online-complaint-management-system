package com.example.demo.complaint.controller;

import com.example.demo.complaint.Complaint;
import com.example.demo.complaint.ComplaintService;
import com.example.demo.complaint.dto.CreateComplaintRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/complaints")
public class ComplaintController {

    private final ComplaintService complaintService;

    public ComplaintController(ComplaintService complaintService) {
        this.complaintService = complaintService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Complaint createComplaint(
            @Valid @RequestBody CreateComplaintRequest request
    ) {
        return complaintService.createComplaint(
                request.title(),
                request.description(),
                request.category()
        );
    }

    @GetMapping("/track/{trackingNumber}")
    public Complaint trackComplaint(@PathVariable String trackingNumber) {
        return complaintService.findByTrackingNumber(trackingNumber)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Complaint not found"
                ));
    }
}