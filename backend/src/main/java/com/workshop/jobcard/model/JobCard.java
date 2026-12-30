package com.workshop.jobcard.model;

import com.workshop.jobcard.model.converter.JobStatusConverter;
import jakarta.persistence.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "job_cards", uniqueConstraints = {
        @UniqueConstraint(name = "uq_job_cards_number", columnNames = "job_card_number"),
        @UniqueConstraint(name = "uq_job_cards_booking", columnNames = "booking_id")
})
public class JobCard {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "job_card_id")
    private Long jobCardId;

    @Column(name = "job_card_number", nullable = false, length = 25)
    private String jobCardNumber;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "booking_id", nullable = false, unique = true,
            foreignKey = @ForeignKey(name = "fk_job_cards_booking"))
    private ServiceBooking booking;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "technician_id",
            foreignKey = @ForeignKey(name = "fk_job_cards_technician"))
    private Technician technician;

    @Column(name = "opened_date", nullable = false)
    private LocalDateTime openedDate;

    @Column(name = "promised_date", nullable = false)
    private LocalDate promisedDate;

    @Column(name = "labour_estimate", nullable = false, precision = 10, scale = 2)
    private BigDecimal labourEstimate;

    @Convert(converter = JobStatusConverter.class)
    @Column(name = "job_status", nullable = false, length = 20)
    private JobStatus jobStatus;

    @Column(name = "completion_notes", columnDefinition = "TEXT")
    private String completionNotes;

    public JobCard() {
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

    public ServiceBooking getBooking() {
        return booking;
    }

    public void setBooking(ServiceBooking booking) {
        this.booking = booking;
    }

    public Technician getTechnician() {
        return technician;
    }

    public void setTechnician(Technician technician) {
        this.technician = technician;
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
}
