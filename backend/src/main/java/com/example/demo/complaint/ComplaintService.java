package com.example.demo.complaint;

import com.example.demo.complaint.repository.ComplaintRepository;
import com.example.demo.user.User;
import com.example.demo.user.repository.UserRepository;
import java.util.List;
import java.util.Locale;
import java.util.Optional;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class ComplaintService {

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
        User citizen = findCitizenByEmail(citizenEmail);

        Complaint complaint = new Complaint();
        complaint.setTitle(title);
        complaint.setDescription(description);
        complaint.setCategory(category);
        complaint.setCitizen(citizen);

        return complaintRepository.save(complaint);
    }

    public List<Complaint> getComplaintsForCitizen(String citizenEmail) {
        User citizen = findCitizenByEmail(citizenEmail);
        return complaintRepository.findByCitizen_IdOrderBySubmittedAtDesc(citizen.getId());
    }

    public List<Complaint> getAllComplaints() {
        return complaintRepository.findAll();
    }

    public Optional<Complaint> findByTrackingNumber(String trackingNumber) {
        return complaintRepository.findByTrackingNumber(trackingNumber);
    }

    private User findCitizenByEmail(String email) {
        String normalizedEmail = email.toLowerCase(Locale.ROOT);

        return userRepository.findByEmail(normalizedEmail)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED,
                        "Citizen account not found"
                ));
    }
}