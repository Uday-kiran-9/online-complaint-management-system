package com.example.demo.complaint;

import com.example.demo.complaint.dto.AdminComplaintResponse;
import com.example.demo.complaint.repository.ComplaintRepository;
import com.example.demo.user.Role;
import com.example.demo.user.User;
import com.example.demo.user.repository.UserRepository;
import java.util.List;
import java.util.Locale;
import java.util.Optional;
import java.util.Set;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class ComplaintService {

    private static final Set<String> OFFICER_STATUSES =
            Set.of("IN_PROGRESS", "RESOLVED", "REJECTED");

    private final ComplaintRepository complaintRepository;
    private final UserRepository userRepository;

    public ComplaintService(
            ComplaintRepository complaintRepository,
            UserRepository userRepository
    ) {
        this.complaintRepository = complaintRepository;
        this.userRepository = userRepository;
    }

    public Complaint createComplaint(
            String title,
            String description,
            String category,
            String citizenEmail
    ) {
        User citizen = findUserByEmail(citizenEmail);

        Complaint complaint = new Complaint();
        complaint.setTitle(title);
        complaint.setDescription(description);
        complaint.setCategory(category);
        complaint.setCitizen(citizen);

        return complaintRepository.save(complaint);
    }

    public List<Complaint> getComplaintsForCitizen(String citizenEmail) {
        User citizen = findUserByEmail(citizenEmail);
        return complaintRepository.findByCitizen_IdOrderBySubmittedAtDesc(citizen.getId());
    }

    @Transactional(readOnly = true)
    public List<AdminComplaintResponse> getAllComplaintsForAdmin() {
        return complaintRepository.findAll(Sort.by(Sort.Direction.DESC, "submittedAt"))
                .stream()
                .map(this::toAdminComplaintResponse)
                .toList();
    }

    @Transactional
    public AdminComplaintResponse assignOfficer(Long complaintId, Long officerId) {
        Complaint complaint = complaintRepository.findById(complaintId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Complaint not found"
                ));

        User officer = userRepository.findById(officerId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Officer not found"
                ));

        if (officer.getRole() != Role.OFFICER) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "The selected account is not an officer"
            );
        }

        if (officer.getDepartment() == null
                || !officer.getDepartment().equalsIgnoreCase(complaint.getCategory())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "The officer's department must match the complaint category"
            );
        }

        complaint.setAssignedOfficer(officer);
        return toAdminComplaintResponse(complaintRepository.save(complaint));
    }

    public List<Complaint> getComplaintsForOfficer(String officerEmail) {
        User officer = findUserByEmail(officerEmail);
        requireOfficer(officer);

        return complaintRepository.findByAssignedOfficer_IdOrderBySubmittedAtAsc(
                officer.getId()
        );
    }

    public Complaint updateComplaintStatus(
            Long complaintId,
            String newStatus,
            String officerEmail
    ) {
        User officer = findUserByEmail(officerEmail);
        requireOfficer(officer);

        if (!OFFICER_STATUSES.contains(newStatus)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Status must be IN_PROGRESS, RESOLVED, or REJECTED"
            );
        }

        Complaint complaint = complaintRepository.findById(complaintId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Complaint not found"
                ));

        if (complaint.getAssignedOfficer() == null
                || !complaint.getAssignedOfficer().getId().equals(officer.getId())) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "You can update only complaints assigned to you"
            );
        }

        complaint.setStatus(newStatus);
        return complaintRepository.save(complaint);
    }

    public Optional<Complaint> findByTrackingNumber(String trackingNumber) {
        return complaintRepository.findByTrackingNumber(trackingNumber);
    }

    private User findUserByEmail(String email) {
        String normalizedEmail = email.toLowerCase(Locale.ROOT);

        return userRepository.findByEmail(normalizedEmail)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED,
                        "User account not found"
                ));
    }

    private void requireOfficer(User user) {
        if (user.getRole() != Role.OFFICER) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Officer access is required"
            );
        }
    }

    private AdminComplaintResponse toAdminComplaintResponse(Complaint complaint) {
        User citizen = complaint.getCitizen();
        User officer = complaint.getAssignedOfficer();

        return new AdminComplaintResponse(
                complaint.getId(),
                complaint.getTrackingNumber(),
                complaint.getTitle(),
                complaint.getDescription(),
                complaint.getCategory(),
                complaint.getStatus(),
                complaint.getSubmittedAt(),
                complaint.getUpdatedAt(),
                citizen == null ? null : citizen.getFullName(),
                citizen == null ? null : citizen.getEmail(),
                officer == null ? null : officer.getId(),
                officer == null ? null : officer.getFullName(),
                officer == null ? null : officer.getDepartment()
        );
    }
}