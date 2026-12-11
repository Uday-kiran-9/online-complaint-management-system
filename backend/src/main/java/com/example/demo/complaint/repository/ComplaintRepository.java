package com.example.demo.complaint.repository;

import com.example.demo.complaint.Complaint;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ComplaintRepository extends JpaRepository<Complaint, Long> {

    Optional<Complaint> findByTrackingNumber(String trackingNumber);

    List<Complaint> findByCitizen_IdOrderBySubmittedAtDesc(Long citizenId);

    List<Complaint> findByAssignedOfficer_IdOrderBySubmittedAtAsc(Long officerId);
}