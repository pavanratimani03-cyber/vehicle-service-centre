package com.workshop.jobcard.model;

import com.workshop.jobcard.model.converter.AvailabilityStatusConverter;
import jakarta.persistence.*;

@Entity
@Table(name = "technicians", uniqueConstraints = {
        @UniqueConstraint(name = "uq_technicians_code", columnNames = "technician_code")
})
public class Technician {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "technician_id")
    private Long technicianId;

    @Column(name = "technician_code", nullable = false, length = 20)
    private String technicianCode;

    @Column(name = "full_name", nullable = false, length = 120)
    private String fullName;

    @Column(name = "skill_area", nullable = false, length = 100)
    private String skillArea;

    @Column(name = "phone", nullable = false, length = 20)
    private String phone;

    @Convert(converter = AvailabilityStatusConverter.class)
    @Column(name = "availability_status", nullable = false, length = 20)
    private AvailabilityStatus availabilityStatus;

    public Technician() {
    }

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
}
