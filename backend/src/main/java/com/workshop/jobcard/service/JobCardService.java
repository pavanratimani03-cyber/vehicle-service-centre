package com.workshop.jobcard.service;

import com.workshop.jobcard.dto.DashboardSummaryDto;
import com.workshop.jobcard.dto.JobCardDto;
import com.workshop.jobcard.exception.BusinessRuleException;
import com.workshop.jobcard.exception.ConflictException;
import com.workshop.jobcard.exception.DuplicateResourceException;
import com.workshop.jobcard.exception.ResourceNotFoundException;
import com.workshop.jobcard.model.*;
import com.workshop.jobcard.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;

@Service
@Transactional
public class JobCardService {

    private static final Set<JobStatus> COMPLETED_REPORT_STATUSES =
            EnumSet.of(JobStatus.COMPLETED, JobStatus.DELIVERED);

    private final JobCardRepository jobCardRepository;
    private final ServiceBookingRepository bookingRepository;
    private final CustomerRepository customerRepository;
    private final VehicleRepository vehicleRepository;
    private final TechnicianRepository technicianRepository;

    public JobCardService(JobCardRepository jobCardRepository,
                          ServiceBookingRepository bookingRepository,
                          CustomerRepository customerRepository,
                          VehicleRepository vehicleRepository,
                          TechnicianRepository technicianRepository) {
        this.jobCardRepository = jobCardRepository;
        this.bookingRepository = bookingRepository;
        this.customerRepository = customerRepository;
        this.vehicleRepository = vehicleRepository;
        this.technicianRepository = technicianRepository;
    }

    @Transactional(readOnly = true)
    public List<JobCardDto> findAll(String search, JobStatus status) {
        List<JobCard> cards = jobCardRepository.findAllWithDetails();
        return cards.stream()
                .filter(jc -> status == null || jc.getJobStatus() == status)
                .filter(jc -> matchesSearch(jc, search))
                .map(this::toDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<JobCardDto> findCompletedReport(String search) {
        List<JobCard> cards = jobCardRepository.findByJobStatusInWithDetails(COMPLETED_REPORT_STATUSES);
        return cards.stream()
                .filter(jc -> matchesSearch(jc, search))
                .map(this::toDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public JobCardDto findById(Long id) {
        JobCard jc = jobCardRepository.findByIdWithDetails(id)
                .orElseThrow(() -> new ResourceNotFoundException("Job card not found with ID: " + id));
        return toDto(jc);
    }

    public JobCardDto create(JobCardDto dto) {
        String number = dto.getJobCardNumber().trim().toUpperCase();
        if (jobCardRepository.existsByJobCardNumberIgnoreCase(number)) {
            throw new DuplicateResourceException("Job card number already exists: " + number);
        }

        ServiceBooking booking = bookingRepository.findById(dto.getBookingId())
                .orElseThrow(() -> new ResourceNotFoundException("Service booking not found with ID: " + dto.getBookingId()));

        if (booking.getBookingStatus() == BookingStatus.CANCELLED) {
            throw new BusinessRuleException("Cannot generate a job card from a cancelled booking.");
        }

        if (jobCardRepository.existsByBookingBookingId(booking.getBookingId())) {
            throw new ConflictException(
                    "Booking '" + booking.getBookingNumber() + "' already has a job card. Each booking may generate only one job card.");
        }

        Technician technician = resolveTechnician(dto.getTechnicianId());
        LocalDateTime openedDate = dto.getOpenedDate() != null ? dto.getOpenedDate() : LocalDateTime.now();

        validateEstimateAndDates(dto.getLabourEstimate(), openedDate, dto.getPromisedDate());

        JobStatus initialStatus = dto.getJobStatus() != null ? dto.getJobStatus() : JobStatus.OPEN;
        if (initialStatus != JobStatus.OPEN) {
            throw new BusinessRuleException("New job cards must start in 'Open' status.");
        }

        JobCard jc = new JobCard();
        jc.setJobCardNumber(number);
        jc.setBooking(booking);
        jc.setTechnician(technician);
        jc.setOpenedDate(openedDate);
        jc.setPromisedDate(dto.getPromisedDate());
        jc.setLabourEstimate(dto.getLabourEstimate());
        jc.setJobStatus(JobStatus.OPEN);
        jc.setCompletionNotes(trimToNull(dto.getCompletionNotes()));

        booking.setBookingStatus(BookingStatus.IN_SERVICE);
        bookingRepository.save(booking);

        JobCard saved = jobCardRepository.save(jc);
        return findById(saved.getJobCardId());
    }

    public JobCardDto update(Long id, JobCardDto dto) {
        JobCard jc = jobCardRepository.findByIdWithDetails(id)
                .orElseThrow(() -> new ResourceNotFoundException("Job card not found with ID: " + id));

        String number = dto.getJobCardNumber().trim().toUpperCase();
        if (jobCardRepository.existsByJobCardNumberIgnoreCaseAndJobCardIdNot(number, id)) {
            throw new DuplicateResourceException("Job card number already exists: " + number);
        }

        // Prevent changing booking to one that already belongs to a different job card
        if (!jc.getBooking().getBookingId().equals(dto.getBookingId())) {
            throw new BusinessRuleException("A job card cannot be reassigned to a different service booking.");
        }

        JobStatus currentStatus = jc.getJobStatus();
        JobStatus targetStatus = dto.getJobStatus() != null ? dto.getJobStatus() : currentStatus;

        if (!currentStatus.canTransitionTo(targetStatus)) {
            throw new BusinessRuleException(
                    "Invalid job status transition from '" + currentStatus.getLabel() +
                    "' to '" + targetStatus.getLabel() + "'. Allowed next statuses: " +
                    currentStatus.getAllowedNextStatuses().stream().map(JobStatus::getLabel).toList());
        }

        LocalDateTime openedDate = dto.getOpenedDate() != null ? dto.getOpenedDate() : jc.getOpenedDate();
        validateEstimateAndDates(dto.getLabourEstimate(), openedDate, dto.getPromisedDate());

        Technician technician = resolveTechnician(dto.getTechnicianId());

        jc.setJobCardNumber(number);
        jc.setTechnician(technician);
        jc.setOpenedDate(openedDate);
        jc.setPromisedDate(dto.getPromisedDate());
        jc.setLabourEstimate(dto.getLabourEstimate());
        jc.setJobStatus(targetStatus);
        jc.setCompletionNotes(trimToNull(dto.getCompletionNotes()));

        // Synchronize booking lifecycle status
        ServiceBooking booking = jc.getBooking();
        if (targetStatus == JobStatus.COMPLETED || targetStatus == JobStatus.DELIVERED) {
            booking.setBookingStatus(BookingStatus.COMPLETED);
        } else {
            booking.setBookingStatus(BookingStatus.IN_SERVICE);
        }
        bookingRepository.save(booking);

        jobCardRepository.save(jc);
        return findById(jc.getJobCardId());
    }

    public void delete(Long id) {
        JobCard jc = jobCardRepository.findByIdWithDetails(id)
                .orElseThrow(() -> new ResourceNotFoundException("Job card not found with ID: " + id));

        if (!jc.getJobStatus().isDeletable()) {
            throw new ConflictException(
                    "Job card '" + jc.getJobCardNumber() + "' is '" + jc.getJobStatus().getLabel() +
                    "' and cannot be deleted. Completed and delivered job cards are retained for records.");
        }

        ServiceBooking booking = jc.getBooking();
        jobCardRepository.delete(jc);

        // Return booking back to Confirmed so it can be re-scheduled or re-converted
        booking.setBookingStatus(BookingStatus.CONFIRMED);
        bookingRepository.save(booking);
    }

    @Transactional(readOnly = true)
    public DashboardSummaryDto getDashboardSummary() {
        List<JobCardDto> allCards = jobCardRepository.findAllWithDetails().stream()
                .map(this::toDto)
                .toList();

        DashboardSummaryDto summary = new DashboardSummaryDto();
        summary.setTotalCustomers(customerRepository.count());
        summary.setTotalVehicles(vehicleRepository.count());
        summary.setTotalBookings(bookingRepository.count());
        summary.setPendingBookings(
                bookingRepository.countByBookingStatus(BookingStatus.SCHEDULED) +
                bookingRepository.countByBookingStatus(BookingStatus.CONFIRMED)
        );
        summary.setTotalTechnicians(technicianRepository.count());
        summary.setAvailableTechnicians(technicianRepository.countByAvailabilityStatus(AvailabilityStatus.AVAILABLE));

        Map<String, Long> byStatus = new LinkedHashMap<>();
        for (JobStatus st : JobStatus.values()) {
            byStatus.put(st.getLabel(), 0L);
        }

        BigDecimal activeEstimate = BigDecimal.ZERO;
        BigDecimal completedEstimate = BigDecimal.ZERO;
        long overdue = 0;
        long dueToday = 0;

        List<JobCardDto> alerts = new ArrayList<>();
        LocalDate upcomingThreshold = LocalDate.now().plusDays(2);

        for (JobCardDto card : allCards) {
            String key = card.getJobStatus().getLabel();
            byStatus.put(key, byStatus.getOrDefault(key, 0L) + 1);

            boolean isCompleted = card.getJobStatus() == JobStatus.COMPLETED || card.getJobStatus() == JobStatus.DELIVERED;
            if (isCompleted) {
                completedEstimate = completedEstimate.add(card.getLabourEstimate());
            } else {
                activeEstimate = activeEstimate.add(card.getLabourEstimate());
                if (card.isOverdue()) {
                    overdue++;
                    alerts.add(card);
                } else if (card.isDueToday()) {
                    dueToday++;
                    alerts.add(card);
                } else if (card.getPromisedDate() != null && !card.getPromisedDate().isAfter(upcomingThreshold)) {
                    alerts.add(card);
                }
            }
        }

        alerts.sort(Comparator.comparing(JobCardDto::getPromisedDate));

        summary.setTotalJobCards(allCards.size());
        summary.setOpenJobs(byStatus.getOrDefault(JobStatus.OPEN.getLabel(), 0L));
        summary.setInProgressJobs(byStatus.getOrDefault(JobStatus.IN_PROGRESS.getLabel(), 0L));
        summary.setOnHoldJobs(byStatus.getOrDefault(JobStatus.ON_HOLD.getLabel(), 0L));
        summary.setCompletedJobs(byStatus.getOrDefault(JobStatus.COMPLETED.getLabel(), 0L));
        summary.setDeliveredJobs(byStatus.getOrDefault(JobStatus.DELIVERED.getLabel(), 0L));
        summary.setOverdueJobs(overdue);
        summary.setDueTodayJobs(dueToday);
        summary.setActiveLabourEstimateTotal(activeEstimate);
        summary.setCompletedLabourEstimateTotal(completedEstimate);
        summary.setJobsByStatus(byStatus);
        summary.setPromisedDateAlerts(alerts);
        summary.setRecentJobCards(allCards.stream().limit(6).toList());
        return summary;
    }

    private Technician resolveTechnician(Long technicianId) {
        if (technicianId == null) {
            return null;
        }
        Technician tech = technicianRepository.findById(technicianId)
                .orElseThrow(() -> new ResourceNotFoundException("Technician not found with ID: " + technicianId));
        if (tech.getAvailabilityStatus() == AvailabilityStatus.INACTIVE) {
            throw new BusinessRuleException("Cannot allocate an Inactive technician: " + tech.getFullName());
        }
        return tech;
    }

    private void validateEstimateAndDates(BigDecimal estimate, LocalDateTime openedDate, LocalDate promisedDate) {
        if (estimate == null || estimate.compareTo(BigDecimal.ZERO) < 0) {
            throw new BusinessRuleException("Labour estimate must be zero or a positive amount.");
        }
        if (promisedDate == null) {
            throw new BusinessRuleException("Promised date is required.");
        }
        if (openedDate != null && promisedDate.isBefore(openedDate.toLocalDate())) {
            throw new BusinessRuleException("Promised date cannot be earlier than the opened date.");
        }
    }

    private boolean matchesSearch(JobCard jc, String search) {
        if (search == null || search.isBlank()) {
            return true;
        }
        String q = search.trim().toLowerCase();
        return contains(jc.getJobCardNumber(), q)
                || (jc.getBooking() != null && contains(jc.getBooking().getBookingNumber(), q))
                || (jc.getBooking() != null && jc.getBooking().getVehicle() != null
                    && contains(jc.getBooking().getVehicle().getRegistrationNumber(), q))
                || (jc.getBooking() != null && jc.getBooking().getVehicle() != null
                    && jc.getBooking().getVehicle().getCustomer() != null
                    && contains(jc.getBooking().getVehicle().getCustomer().getFullName(), q))
                || (jc.getTechnician() != null && contains(jc.getTechnician().getFullName(), q));
    }

    private boolean contains(String value, String q) {
        return value != null && value.toLowerCase().contains(q);
    }

    private String trimToNull(String value) {
        if (value == null || value.isBlank()) {
            return null;
        }
        return value.trim();
    }

    private JobCardDto toDto(JobCard jc) {
        JobCardDto dto = new JobCardDto();
        dto.setJobCardId(jc.getJobCardId());
        dto.setJobCardNumber(jc.getJobCardNumber());
        dto.setOpenedDate(jc.getOpenedDate());
        dto.setPromisedDate(jc.getPromisedDate());
        dto.setLabourEstimate(jc.getLabourEstimate());
        dto.setJobStatus(jc.getJobStatus());
        dto.setCompletionNotes(jc.getCompletionNotes());

        LocalDate today = LocalDate.now();
        boolean active = jc.getJobStatus() != JobStatus.COMPLETED && jc.getJobStatus() != JobStatus.DELIVERED;
        dto.setOverdue(active && jc.getPromisedDate() != null && jc.getPromisedDate().isBefore(today));
        dto.setDueToday(active && jc.getPromisedDate() != null && jc.getPromisedDate().isEqual(today));
        dto.setAllowedNextStatuses(jc.getJobStatus().getAllowedNextStatuses().stream()
                .map(JobStatus::getLabel)
                .toList());

        if (jc.getBooking() != null) {
            ServiceBooking b = jc.getBooking();
            dto.setBookingId(b.getBookingId());
            dto.setBookingNumber(b.getBookingNumber());
            dto.setComplaint(b.getComplaint());
            if (b.getVehicle() != null) {
                Vehicle v = b.getVehicle();
                dto.setVehicleId(v.getVehicleId());
                dto.setRegistrationNumber(v.getRegistrationNumber());
                dto.setVehicleLabel(v.getMake() + " " + v.getModel() + " (" + v.getYear() + ")");
                if (v.getCustomer() != null) {
                    dto.setCustomerName(v.getCustomer().getFullName());
                    dto.setCustomerPhone(v.getCustomer().getPhone());
                }
            }
        }

        if (jc.getTechnician() != null) {
            Technician t = jc.getTechnician();
            dto.setTechnicianId(t.getTechnicianId());
            dto.setTechnicianName(t.getFullName());
            dto.setTechnicianCode(t.getTechnicianCode());
            dto.setTechnicianSkillArea(t.getSkillArea());
        }

        return dto;
    }
}
