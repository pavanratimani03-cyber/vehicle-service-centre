package com.workshop.jobcard.controller;

import com.workshop.jobcard.dto.ServiceBookingDto;
import com.workshop.jobcard.model.BookingStatus;
import com.workshop.jobcard.service.ServiceBookingService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/service-bookings")
public class ServiceBookingController {

    private final ServiceBookingService bookingService;

    public ServiceBookingController(ServiceBookingService bookingService) {
        this.bookingService = bookingService;
    }

    @GetMapping
    public ResponseEntity<List<ServiceBookingDto>> getAll(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String status) {
        BookingStatus parsedStatus = (status != null && !status.isBlank()) ? BookingStatus.fromValue(status) : null;
        return ResponseEntity.ok(bookingService.findAll(search, parsedStatus));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ServiceBookingDto> getById(@PathVariable Long id) {
        return ResponseEntity.ok(bookingService.findById(id));
    }

    @PostMapping
    public ResponseEntity<ServiceBookingDto> create(@Valid @RequestBody ServiceBookingDto dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(bookingService.create(dto));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ServiceBookingDto> update(@PathVariable Long id, @Valid @RequestBody ServiceBookingDto dto) {
        return ResponseEntity.ok(bookingService.update(id, dto));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        bookingService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
