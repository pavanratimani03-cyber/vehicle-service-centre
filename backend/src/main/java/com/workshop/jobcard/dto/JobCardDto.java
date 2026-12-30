package com.workshop.jobcard.dto;

import com.workshop.jobcard.model.JobStatus;
import jakarta.validation.constraints.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public class JobCardDto {
    private Long jobCardId;

    @NotBlank(message = "Job card number is required")
    @Size(min = 3, max = 25, message = "Job card number must be 3 to 25 characters")
    @Pattern(regexp = "^[A-Za-z0-9-]+$", message = "Job card number may contain only letters, numbers, and hyphens")
    private String jobCardNumber;

    @NotNull(message = "Service booking is required")
    private Long bookingId;

    // Optional: technician may be assigned during creation or later
    private Long technicianId;

    private LocalDateTime openedDate;

    @NotNull(message = "Promised date is required")
    private LocalDate promisedDate;

    @NotNull(message = "Labour estimate is required")
    @DecimalMin(value = "0.00", inclusive = true, message = "Labour estimate must be zero or positive")
    @Digits(integer = 8, fraction = 2, message = "Labour estimate must have at most 8 integer digits and 2 decimals")
    private BigDecimal labourEstimate;

    private JobStatus jobStatus;

    @Size(max = 4000, message = "Completion / task notes must not exceed 4000 characters")
    private String completionNotes;

    // Read-only convenience fields for UI display & reports
    private String bookingNumber;
    private String complaint;
    private Long vehicleId;
    private String registrationNumber;
    private String vehicleLabel;
    private String customerName;
    private String customerPhone;
    private String technicianName;
    private String technicianCode;
    private String technicianSkillArea;
    private boolean overdue;
    private boolean dueToday;
    private List<String> allowedNextStatuses;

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

    public Long getBookingId() {
        return bookingId;
    }

    public void setBookingId(Long bookingId) {
        this.bookingId = bookingId;
    }

    public Long getTechnicianId() {
        return technicianId;
    }

    public void setTechnicianId(Long technicianId) {
        this.technicianId = technicianId;
    }

    public LocalDateTime getOpenedDate() {
        return openedDate;
    }

    public void setOpenedDate(LocalDateTime openedDate) {
        this.openedDate = openedDate;
    }

    public LocalDate getPromisedDate() {
        return promisedDate;
    }

    public void setPromisedDate(LocalDate promisedDate) {
        this.promisedDate = promisedDate;
    }

    public BigDecimal getLabourEstimate() {
        return labourEstimate;
    }

    public void setLabourEstimate(BigDecimal labourEstimate) {
        this.labourEstimate = labourEstimate;
    }

    public JobStatus getJobStatus() {
        return jobStatus;
    }

    public void setJobStatus(JobStatus jobStatus) {
        this.jobStatus = jobStatus;
    }

    public String getCompletionNotes() {
        return completionNotes;
    }

    public void setCompletionNotes(String completionNotes) {
        this.completionNotes = completionNotes;
    }

    public String getBookingNumber() {
        return bookingNumber;
    }

    public void setBookingNumber(String bookingNumber) {
        this.bookingNumber = bookingNumber;
    }

    public String getComplaint() {
        return complaint;
    }

    public void setComplaint(String complaint) {
        this.complaint = complaint;
    }

    public Long getVehicleId() {
        return vehicleId;
    }

    public void setVehicleId(Long vehicleId) {
        this.vehicleId = vehicleId;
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

    public String getCustomerPhone() {
        return customerPhone;
    }

    public void setCustomerPhone(String customerPhone) {
        this.customerPhone = customerPhone;
    }

    public String getTechnicianName() {
        return technicianName;
    }

    public void setTechnicianName(String technicianName) {
        this.technicianName = technicianName;
    }

    public String getTechnicianCode() {
        return technicianCode;
    }

    public void setTechnicianCode(String technicianCode) {
        this.technicianCode = technicianCode;
    }

    public String getTechnicianSkillArea() {
        return technicianSkillArea;
    }

    public void setTechnicianSkillArea(String technicianSkillArea) {
        this.technicianSkillArea = technicianSkillArea;
    }

    public boolean isOverdue() {
        return overdue;
    }

    public void setOverdue(boolean overdue) {
        this.overdue = overdue;
    }

    public boolean isDueToday() {
        return dueToday;
    }

    public void setDueToday(boolean dueToday) {
        this.dueToday = dueToday;
    }

    public List<String> getAllowedNextStatuses() {
        return allowedNextStatuses;
    }

    public void setAllowedNextStatuses(List<String> allowedNextStatuses) {
        this.allowedNextStatuses = allowedNextStatuses;
    }
}
