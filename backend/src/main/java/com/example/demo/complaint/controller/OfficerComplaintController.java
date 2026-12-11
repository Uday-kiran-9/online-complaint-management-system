package com.example.demo.complaint.controller;

import com.example.demo.complaint.Complaint;
import com.example.demo.complaint.ComplaintService;
import com.example.demo.complaint.dto.UpdateComplaintStatusRequest;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/officer/complaints")
public class OfficerComplaintController {

    private final ComplaintService complaintService;

    public OfficerComplaintController(ComplaintService complaintService) {
        this.complaintService = complaintService;
    }

    @GetMapping
    public List<Complaint> getAssignedComplaints(Authentication authentication) {
        return complaintService.getComplaintsForOfficer(authentication.getName());
    }

    @PatchMapping("/{complaintId}/status")
    public Complaint updateComplaintStatus(
            @PathVariable Long complaintId,
            @Valid @RequestBody UpdateComplaintStatusRequest request,
            Authentication authentication
    ) {
        return complaintService.updateComplaintStatus(
                complaintId,
                request.status(),
                authentication.getName()
        );
    }
}