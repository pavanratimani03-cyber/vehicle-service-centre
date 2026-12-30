package com.workshop.jobcard.service;

import com.workshop.jobcard.dto.VehicleDto;
import com.workshop.jobcard.exception.ConflictException;
import com.workshop.jobcard.exception.DuplicateResourceException;
import com.workshop.jobcard.exception.ResourceNotFoundException;
import com.workshop.jobcard.model.Customer;
import com.workshop.jobcard.model.Vehicle;
import com.workshop.jobcard.repository.ServiceBookingRepository;
import com.workshop.jobcard.repository.VehicleRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class VehicleService {

    private final VehicleRepository vehicleRepository;
    private final CustomerService customerService;
    private final ServiceBookingRepository bookingRepository;

    public VehicleService(VehicleRepository vehicleRepository,
                          CustomerService customerService,
                          ServiceBookingRepository bookingRepository) {
        this.vehicleRepository = vehicleRepository;
        this.customerService = customerService;
        this.bookingRepository = bookingRepository;
    }

    @Transactional(readOnly = true)
    public List<VehicleDto> findAll(String search, Long customerId) {
        List<Vehicle> vehicles;
        if (customerId != null) {
            vehicles = vehicleRepository.findByCustomerCustomerIdOrderByVehicleIdDesc(customerId);
        } else if (search != null && !search.isBlank()) {
            vehicles = vehicleRepository.search(search.trim());
        } else {
            vehicles = vehicleRepository.findAllWithCustomer();
        }
        return vehicles.stream().map(this::toDto).toList();
    }

    @Transactional(readOnly = true)
    public VehicleDto findById(Long id) {
        return toDto(getEntity(id));
    }

    public VehicleDto create(VehicleDto dto) {
        String regNo = normalizeRegistration(dto.getRegistrationNumber());
        if (vehicleRepository.existsByRegistrationNumberIgnoreCase(regNo)) {
            throw new DuplicateResourceException("Duplicate vehicle registration number: " + regNo);
        }

        Customer customer = customerService.getEntity(dto.getCustomerId());
        Vehicle vehicle = new Vehicle();
        vehicle.setRegistrationNumber(regNo);
        vehicle.setMake(dto.getMake().trim());
        vehicle.setModel(dto.getModel().trim());
        vehicle.setYear(dto.getYear());
        vehicle.setFuelType(dto.getFuelType());
        vehicle.setCustomer(customer);
        vehicle.setOdometerReading(dto.getOdometerReading());

        return toDto(vehicleRepository.save(vehicle));
    }

    public VehicleDto update(Long id, VehicleDto dto) {
        Vehicle vehicle = getEntity(id);
        String regNo = normalizeRegistration(dto.getRegistrationNumber());
        if (vehicleRepository.existsByRegistrationNumberIgnoreCaseAndVehicleIdNot(regNo, id)) {
            throw new DuplicateResourceException("Duplicate vehicle registration number: " + regNo);
        }

        Customer customer = customerService.getEntity(dto.getCustomerId());
        vehicle.setRegistrationNumber(regNo);
        vehicle.setMake(dto.getMake().trim());
        vehicle.setModel(dto.getModel().trim());
        vehicle.setYear(dto.getYear());
        vehicle.setFuelType(dto.getFuelType());
        vehicle.setCustomer(customer);
        vehicle.setOdometerReading(dto.getOdometerReading());

        return toDto(vehicleRepository.save(vehicle));
    }

    public void delete(Long id) {
        Vehicle vehicle = getEntity(id);
        if (bookingRepository.existsByVehicleVehicleId(id)) {
            throw new ConflictException(
                    "Cannot delete vehicle '" + vehicle.getRegistrationNumber() + "' because service bookings exist for it.");
        }
        vehicleRepository.delete(vehicle);
    }

    @Transactional(readOnly = true)
    public Vehicle getEntity(Long id) {
        return vehicleRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Vehicle not found with ID: " + id));
    }

    private String normalizeRegistration(String raw) {
        return raw.trim().replaceAll("\\s+", "").toUpperCase();
    }

    private VehicleDto toDto(Vehicle v) {
        VehicleDto dto = new VehicleDto();
        dto.setVehicleId(v.getVehicleId());
        dto.setRegistrationNumber(v.getRegistrationNumber());
        dto.setMake(v.getMake());
        dto.setModel(v.getModel());
        dto.setYear(v.getYear());
        dto.setFuelType(v.getFuelType());
        dto.setOdometerReading(v.getOdometerReading());
        if (v.getCustomer() != null) {
            dto.setCustomerId(v.getCustomer().getCustomerId());
            dto.setCustomerName(v.getCustomer().getFullName());
            dto.setCustomerCode(v.getCustomer().getCustomerCode());
        }
        return dto;
    }
}
