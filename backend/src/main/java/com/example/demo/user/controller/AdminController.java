package com.example.demo.user.controller;

import com.example.demo.complaint.ComplaintService;
import com.example.demo.complaint.dto.AdminComplaintResponse;
import com.example.demo.complaint.dto.AssignComplaintRequest;
import com.example.demo.user.dto.CreateOfficerRequest;
import com.example.demo.user.dto.OfficerResponse;
import com.example.demo.user.service.UserService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final UserService userService;
    private final ComplaintService complaintService;

    public AdminController(
            UserService userService,
            ComplaintService complaintService
    ) {
        this.userService = userService;
        this.complaintService = complaintService;
    }

    @GetMapping("/officers")
    public List<OfficerResponse> getOfficers() {
        return userService.getOfficers();
    }

    @PostMapping("/officers")
    @ResponseStatus(HttpStatus.CREATED)
    public OfficerResponse createOfficer(
            @Valid @RequestBody CreateOfficerRequest request
    ) {
        return userService.createOfficer(request);
    }

    @GetMapping("/complaints")
    public List<AdminComplaintResponse> getAllComplaints() {
        return complaintService.getAllComplaintsForAdmin();
    }

    @PutMapping("/complaints/{complaintId}/assign")
    public AdminComplaintResponse assignOfficer(
            @PathVariable Long complaintId,
            @Valid @RequestBody AssignComplaintRequest request
    ) {
        return complaintService.assignOfficer(
                complaintId,
                request.officerId()
        );
    }
}