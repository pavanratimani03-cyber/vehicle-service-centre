package com.workshop.jobcard.repository;

import com.workshop.jobcard.model.AvailabilityStatus;
import com.workshop.jobcard.model.Technician;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface TechnicianRepository extends JpaRepository<Technician, Long> {
    boolean existsByTechnicianCodeIgnoreCase(String technicianCode);
    boolean existsByTechnicianCodeIgnoreCaseAndTechnicianIdNot(String technicianCode, Long technicianId);
    long countByAvailabilityStatus(AvailabilityStatus status);

    @Query("SELECT t FROM Technician t WHERE " +
           "LOWER(t.technicianCode) LIKE LOWER(CONCAT('%', :q, '%')) OR " +
           "LOWER(t.fullName) LIKE LOWER(CONCAT('%', :q, '%')) OR " +
           "LOWER(t.skillArea) LIKE LOWER(CONCAT('%', :q, '%')) OR " +
           "LOWER(t.phone) LIKE LOWER(CONCAT('%', :q, '%')) " +
           "ORDER BY t.technicianId DESC")
    List<Technician> search(@Param("q") String query);
}
