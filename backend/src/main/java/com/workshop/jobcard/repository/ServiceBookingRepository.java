package com.workshop.jobcard.repository;

import com.workshop.jobcard.model.BookingStatus;
import com.workshop.jobcard.model.ServiceBooking;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface ServiceBookingRepository extends JpaRepository<ServiceBooking, Long> {
    boolean existsByBookingNumberIgnoreCase(String bookingNumber);
    boolean existsByBookingNumberIgnoreCaseAndBookingIdNot(String bookingNumber, Long bookingId);
    boolean existsByVehicleVehicleId(Long vehicleId);
    long countByBookingStatus(BookingStatus status);

    @Query("SELECT b FROM ServiceBooking b JOIN FETCH b.vehicle v JOIN FETCH v.customer c ORDER BY b.bookingId DESC")
    List<ServiceBooking> findAllWithDetails();

    @Query("SELECT b FROM ServiceBooking b JOIN FETCH b.vehicle v JOIN FETCH v.customer c WHERE " +
           "LOWER(b.bookingNumber) LIKE LOWER(CONCAT('%', :q, '%')) OR " +
           "LOWER(v.registrationNumber) LIKE LOWER(CONCAT('%', :q, '%')) OR " +
           "LOWER(c.fullName) LIKE LOWER(CONCAT('%', :q, '%')) OR " +
           "LOWER(b.complaint) LIKE LOWER(CONCAT('%', :q, '%')) " +
           "ORDER BY b.bookingId DESC")
    List<ServiceBooking> search(@Param("q") String query);
}
