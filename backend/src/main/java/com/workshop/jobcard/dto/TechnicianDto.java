package com.workshop.jobcard.dto;

import com.workshop.jobcard.model.AvailabilityStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public class TechnicianDto {
    private Long technicianId;

    @NotBlank(message = "Technician code is required")
    @Size(min = 3, max = 20, message = "Technician code must be 3 to 20 characters")
    @Pattern(regexp = "^[A-Za-z0-9-]+$", message = "Technician code may contain only letters, numbers, and hyphens")
    private String technicianCode;

    @NotBlank(message = "Full name is required")
    @Size(min = 2, max = 120, message = "Full name must be 2 to 120 characters")
    private String fullName;

    @NotBlank(message = "Skill area is required")
    @Size(min = 2, max = 100, message = "Skill area must be 2 to 100 characters")
    private String skillArea;

    @NotBlank(message = "Phone number is required")
    @Pattern(regexp = "^[0-9+\\-\\s]{7,20}$", message = "Enter a valid phone number (7-20 digits/symbols)")
    private String phone;

    @NotNull(message = "Availability status is required")
    private AvailabilityStatus availabilityStatus;

    private Long activeJobCount;

    public Long getTechnicianId() {
        return technicianId;
    }

    public void setTechnicianId(Long technicianId) {
        this.technicianId = technicianId;
    }

    public String getTechnicianCode() {
        return technicianCode;
    }

    public void setTechnicianCode(String technicianCode) {
        this.technicianCode = technicianCode;
    }

    public String getFullName() {
        return fullName;
    }

    public void setFullName(String fullName) {
        this.fullName = fullName;
    }

    public String getSkillArea() {
        return skillArea;
    }

    public void setSkillArea(String skillArea) {
        this.skillArea = skillArea;
    }

    public String getPhone() {
        return phone;
    }

    public void setPhone(String phone) {
        this.phone = phone;
    }

    public AvailabilityStatus getAvailabilityStatus() {
        return availabilityStatus;
    }

    public void setAvailabilityStatus(AvailabilityStatus availabilityStatus) {
        this.availabilityStatus = availabilityStatus;
    }

    public Long getActiveJobCount() {
        return activeJobCount;
    }

    public void setActiveJobCount(Long activeJobCount) {
        this.activeJobCount = activeJobCount;
    }
}
