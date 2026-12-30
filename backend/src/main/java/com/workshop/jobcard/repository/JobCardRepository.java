package com.workshop.jobcard.repository;

import com.workshop.jobcard.model.JobCard;
import com.workshop.jobcard.model.JobStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface JobCardRepository extends JpaRepository<JobCard, Long> {
    boolean existsByJobCardNumberIgnoreCase(String jobCardNumber);
    boolean existsByJobCardNumberIgnoreCaseAndJobCardIdNot(String jobCardNumber, Long jobCardId);
    boolean existsByBookingBookingId(Long bookingId);
    Optional<JobCard> findByBookingBookingId(Long bookingId);
    boolean existsByTechnicianTechnicianIdAndJobStatusIn(Long technicianId, Collection<JobStatus> statuses);
    List<JobCard> findByTechnicianTechnicianId(Long technicianId);
    long countByJobStatus(JobStatus status);
    long countByTechnicianTechnicianIdAndJobStatusIn(Long technicianId, Collection<JobStatus> statuses);

    @Query("SELECT j FROM JobCard j " +
           "JOIN FETCH j.booking b " +
           "JOIN FETCH b.vehicle v " +
           "JOIN FETCH v.customer c " +
           "LEFT JOIN FETCH j.technician t " +
           "ORDER BY j.jobCardId DESC")
    List<JobCard> findAllWithDetails();

    @Query("SELECT j FROM JobCard j " +
           "JOIN FETCH j.booking b " +
           "JOIN FETCH b.vehicle v " +
           "JOIN FETCH v.customer c " +
           "LEFT JOIN FETCH j.technician t " +
           "WHERE j.jobCardId = :id")
    Optional<JobCard> findByIdWithDetails(@Param("id") Long id);

    @Query("SELECT j FROM JobCard j " +
           "JOIN FETCH j.booking b " +
           "JOIN FETCH b.vehicle v " +
           "JOIN FETCH v.customer c " +
           "LEFT JOIN FETCH j.technician t " +
           "WHERE j.jobStatus IN :statuses " +
           "ORDER BY j.promisedDate DESC, j.jobCardId DESC")
    List<JobCard> findByJobStatusInWithDetails(@Param("statuses") Collection<JobStatus> statuses);
}
