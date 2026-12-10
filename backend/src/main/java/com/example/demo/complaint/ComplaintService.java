package com.example.demo.complaint;

import com.example.demo.complaint.repository.ComplaintRepository;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Optional;

@Service
public class ComplaintService {

    private final ComplaintRepository complaintRepository;

    public ComplaintService(ComplaintRepository complaintRepository) {
        this.complaintRepository = complaintRepository;
    }

    public Complaint createComplaint(
            String title,
            String description,
            String category
    ) {
        Complaint complaint = new Complaint();
        complaint.setTitle(title);
        complaint.setDescription(description);
        complaint.setCategory(category);
        return complaintRepository.save(complaint);
    }

    public List<Complaint> getAllComplaints() {
        return complaintRepository.findAll();
    }
    public Optional<Complaint> findByTrackingNumber(String trackingNumber) {
        return complaintRepository.findByTrackingNumber(trackingNumber);
    }
}