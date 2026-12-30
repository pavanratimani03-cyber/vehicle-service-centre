package com.workshop.jobcard.service;

import com.workshop.jobcard.dto.ServiceBookingDto;
import com.workshop.jobcard.exception.BusinessRuleException;
import com.workshop.jobcard.exception.ConflictException;
import com.workshop.jobcard.exception.DuplicateResourceException;
import com.workshop.jobcard.exception.ResourceNotFoundException;
import com.workshop.jobcard.model.BookingStatus;
import com.workshop.jobcard.model.JobCard;
import com.workshop.jobcard.model.ServiceBooking;
import com.workshop.jobcard.model.Vehicle;
import com.workshop.jobcard.repository.JobCardRepository;
import com.workshop.jobcard.repository.ServiceBookingRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
@Transactional
public class ServiceBookingService {

    private final ServiceBookingRepository bookingRepository;
    private final VehicleService vehicleService;
    private final JobCardRepository jobCardRepository;

    public ServiceBookingService(ServiceBookingRepository bookingRepository,
                                 VehicleService vehicleService,
                                 JobCardRepository jobCardRepository) {
        this.bookingRepository = bookingRepository;
        this.vehicleService = vehicleService;
        this.jobCardRepository = jobCardRepository;
    }

    @Transactional(readOnly = true)
    public List<ServiceBookingDto> findAll(String search, BookingStatus status) {
        List<ServiceBooking> bookings = (search != null && !search.isBlank())
                ? bookingRepository.search(search.trim())
                : bookingRepository.findAllWithDetails();
        if (status != null) {
            bookings = bookings.stream().filter(b -> b.getBookingStatus() == status).toList();
        }
        return bookings.stream().map(this::toDto).toList();
    }

    @Transactional(readOnly = true)
    public ServiceBookingDto findById(Long id) {
        return toDto(getEntity(id));
    }

    public ServiceBookingDto create(ServiceBookingDto dto) {
        String bookingNumber = dto.getBookingNumber().trim().toUpperCase();
        if (bookingRepository.existsByBookingNumberIgnoreCase(bookingNumber)) {
            throw new DuplicateResourceException("Booking number already exists: " + bookingNumber);
        }

        Vehicle vehicle = vehicleService.getEntity(dto.getVehicleId());
        LocalDateTime bookingDate = dto.getBookingDate() != null ? dto.getBookingDate() : LocalDateTime.now();

        if (dto.getPreferredDate().isBefore(bookingDate.toLocalDate())) {
            throw new BusinessRuleException("Preferred service date cannot be earlier than the booking date.");
        }

        ServiceBooking booking = new ServiceBooking();
        booking.setBookingNumber(bookingNumber);
        booking.setVehicle(vehicle);
        booking.setBookingDate(bookingDate);
        booking.setPreferredDate(dto.getPreferredDate());
        booking.setComplaint(dto.getComplaint().trim());
        booking.setBookingStatus(dto.getBookingStatus() != null ? dto.getBookingStatus() : BookingStatus.SCHEDULED);

        return toDto(bookingRepository.save(booking));
    }

    public ServiceBookingDto update(Long id, ServiceBookingDto dto) {
        ServiceBooking booking = getEntity(id);
        String bookingNumber = dto.getBookingNumber().trim().toUpperCase();
        if (bookingRepository.existsByBookingNumberIgnoreCaseAndBookingIdNot(bookingNumber, id)) {
            throw new DuplicateResourceException("Booking number already exists: " + bookingNumber);
        }

        Vehicle vehicle = vehicleService.getEntity(dto.getVehicleId());
        LocalDateTime bookingDate = dto.getBookingDate() != null ? dto.getBookingDate() : booking.getBookingDate();

        if (dto.getPreferredDate().isBefore(bookingDate.toLocalDate())) {
            throw new BusinessRuleException("Preferred service date cannot be earlier than the booking date.");
        }

        BookingStatus requestedStatus = dto.getBookingStatus() != null ? dto.getBookingStatus() : booking.getBookingStatus();
        if (requestedStatus == BookingStatus.CANCELLED && jobCardRepository.existsByBookingBookingId(id)) {
            throw new ConflictException("Cannot cancel a booking that already has a linked job card.");
        }

        booking.setBookingNumber(bookingNumber);
        booking.setVehicle(vehicle);
        booking.setBookingDate(bookingDate);
        booking.setPreferredDate(dto.getPreferredDate());
        booking.setComplaint(dto.getComplaint().trim());
        booking.setBookingStatus(requestedStatus);

        return toDto(bookingRepository.save(booking));
    }

    public void delete(Long id) {
        ServiceBooking booking = getEntity(id);
        if (jobCardRepository.existsByBookingBookingId(id)) {
            throw new ConflictException(
                    "Cannot delete booking '" + booking.getBookingNumber() + "' because a job card has been generated from it.");
        }
        bookingRepository.delete(booking);
    }

    @Transactional(readOnly = true)
    public ServiceBooking getEntity(Long id) {
        return bookingRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Service booking not found with ID: " + id));
    }

    private ServiceBookingDto toDto(ServiceBooking b) {
        ServiceBookingDto dto = new ServiceBookingDto();
        dto.setBookingId(b.getBookingId());
        dto.setBookingNumber(b.getBookingNumber());
        dto.setBookingDate(b.getBookingDate());
        dto.setPreferredDate(b.getPreferredDate());
        dto.setComplaint(b.getComplaint());
        dto.setBookingStatus(b.getBookingStatus());

        if (b.getVehicle() != null) {
            dto.setVehicleId(b.getVehicle().getVehicleId());
            dto.setRegistrationNumber(b.getVehicle().getRegistrationNumber());
            dto.setVehicleLabel(b.getVehicle().getMake() + " " + b.getVehicle().getModel() + " (" + b.getVehicle().getYear() + ")");
            if (b.getVehicle().getCustomer() != null) {
                dto.setCustomerName(b.getVehicle().getCustomer().getFullName());
            }
        }

        Optional<JobCard> jobCard = jobCardRepository.findByBookingBookingId(b.getBookingId());
        jobCard.ifPresent(jc -> {
            dto.setJobCardId(jc.getJobCardId());
            dto.setJobCardNumber(jc.getJobCardNumber());
        });

        return dto;
    }
}
