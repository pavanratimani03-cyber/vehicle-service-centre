package com.workshop.jobcard.dto;

import com.workshop.jobcard.model.BookingStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;
import java.time.LocalDateTime;

public class ServiceBookingDto {
    private Long bookingId;

    @NotBlank(message = "Booking number is required")
    @Size(min = 3, max = 25, message = "Booking number must be 3 to 25 characters")
    @Pattern(regexp = "^[A-Za-z0-9-]+$", message = "Booking number may contain only letters, numbers, and hyphens")
    private String bookingNumber;

    @NotNull(message = "Vehicle is required")
    private Long vehicleId;

    private LocalDateTime bookingDate;

    @NotNull(message = "Preferred service date is required")
    private LocalDate preferredDate;

    @NotBlank(message = "Complaint / service requirement is required")
    @Size(min = 5, max = 2000, message = "Complaint must be 5 to 2000 characters")
    private String complaint;

    private BookingStatus bookingStatus;

    // Read-only convenience fields for UI display
    private String registrationNumber;
    private String vehicleLabel;
    private String customerName;
    private Long jobCardId;
    private String jobCardNumber;

    public Long getBookingId() {
        return bookingId;
    }

    public void setBookingId(Long bookingId) {
        this.bookingId = bookingId;
    }

    public String getBookingNumber() {
        return bookingNumber;
    }

    public void setBookingNumber(String bookingNumber) {
        this.bookingNumber = bookingNumber;
    }

    public Long getVehicleId() {
        return vehicleId;
    }

    public void setVehicleId(Long vehicleId) {
        this.vehicleId = vehicleId;
    }

    public LocalDateTime getBookingDate() {
        return bookingDate;
    }

    public void setBookingDate(LocalDateTime bookingDate) {
        this.bookingDate = bookingDate;
    }

    public LocalDate getPreferredDate() {
        return preferredDate;
    }

    public void setPreferredDate(LocalDate preferredDate) {
        this.preferredDate = preferredDate;
    }

    public String getComplaint() {
        return complaint;
    }

    public void setComplaint(String complaint) {
        this.complaint = complaint;
    }

    public BookingStatus getBookingStatus() {
        return bookingStatus;
    }

    public void setBookingStatus(BookingStatus bookingStatus) {
        this.bookingStatus = bookingStatus;
    }

    public String getRegistrationNumber() {
        return registrationNumber;
    }

    public void setRegistrationNumber(String registrationNumber) {
        this.registrationNumber = registrationNumber;
    }

    public String getVehicleLabel() {
        return vehicleLabel;
    }

    public void setVehicleLabel(String vehicleLabel) {
        this.vehicleLabel = vehicleLabel;
    }

    public String getCustomerName() {
        return customerName;
    }

    public void setCustomerName(String customerName) {
        this.customerName = customerName;
    }

    public Long getJobCardId() {
        return jobCardId;
    }

    public void setJobCardId(Long jobCardId) {
        this.jobCardId = jobCardId;
    }

    public String getJobCardNumber() {
        return jobCardNumber;
    }

    public void setJobCardNumber(String jobCardNumber) {
        this.jobCardNumber = jobCardNumber;
    }
}
