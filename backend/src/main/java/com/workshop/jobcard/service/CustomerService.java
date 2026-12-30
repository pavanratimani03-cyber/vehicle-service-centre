package com.workshop.jobcard.service;

import com.workshop.jobcard.dto.CustomerDto;
import com.workshop.jobcard.exception.ConflictException;
import com.workshop.jobcard.exception.DuplicateResourceException;
import com.workshop.jobcard.exception.ResourceNotFoundException;
import com.workshop.jobcard.model.Customer;
import com.workshop.jobcard.repository.CustomerRepository;
import com.workshop.jobcard.repository.VehicleRepository;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class CustomerService {

    private final CustomerRepository customerRepository;
    private final VehicleRepository vehicleRepository;

    public CustomerService(CustomerRepository customerRepository, VehicleRepository vehicleRepository) {
        this.customerRepository = customerRepository;
        this.vehicleRepository = vehicleRepository;
    }

    @Transactional(readOnly = true)
    public List<CustomerDto> findAll(String search) {
        List<Customer> customers = (search != null && !search.isBlank())
                ? customerRepository.search(search.trim())
                : customerRepository.findAll(Sort.by(Sort.Direction.DESC, "customerId"));
        return customers.stream().map(this::toDto).toList();
    }

    @Transactional(readOnly = true)
    public CustomerDto findById(Long id) {
        return toDto(getEntity(id));
    }

    public CustomerDto create(CustomerDto dto) {
        String code = dto.getCustomerCode().trim().toUpperCase();
        String email = dto.getEmail().trim().toLowerCase();

        if (customerRepository.existsByCustomerCodeIgnoreCase(code)) {
            throw new DuplicateResourceException("Customer code already exists: " + code);
        }
        if (customerRepository.existsByEmailIgnoreCase(email)) {
            throw new DuplicateResourceException("Email address is already registered: " + email);
        }

        Customer entity = new Customer();
        entity.setCustomerCode(code);
        entity.setFullName(dto.getFullName().trim());
        entity.setPhone(dto.getPhone().trim());
        entity.setEmail(email);
        entity.setAddress(dto.getAddress().trim());

        return toDto(customerRepository.save(entity));
    }

    public CustomerDto update(Long id, CustomerDto dto) {
        Customer entity = getEntity(id);
        String code = dto.getCustomerCode().trim().toUpperCase();
        String email = dto.getEmail().trim().toLowerCase();

        if (customerRepository.existsByCustomerCodeIgnoreCaseAndCustomerIdNot(code, id)) {
            throw new DuplicateResourceException("Customer code already exists: " + code);
        }
        if (customerRepository.existsByEmailIgnoreCaseAndCustomerIdNot(email, id)) {
            throw new DuplicateResourceException("Email address is already registered: " + email);
        }

        entity.setCustomerCode(code);
        entity.setFullName(dto.getFullName().trim());
        entity.setPhone(dto.getPhone().trim());
        entity.setEmail(email);
        entity.setAddress(dto.getAddress().trim());

        return toDto(customerRepository.save(entity));
    }

    public void delete(Long id) {
        Customer entity = getEntity(id);
        if (vehicleRepository.existsByCustomerCustomerId(id)) {
            throw new ConflictException(
                    "Cannot delete customer '" + entity.getFullName() + "' because vehicles are registered under this customer.");
        }
        customerRepository.delete(entity);
    }

    @Transactional(readOnly = true)
    public Customer getEntity(Long id) {
        return customerRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found with ID: " + id));
    }

    private CustomerDto toDto(Customer c) {
        CustomerDto dto = new CustomerDto();
        dto.setCustomerId(c.getCustomerId());
        dto.setCustomerCode(c.getCustomerCode());
        dto.setFullName(c.getFullName());
        dto.setPhone(c.getPhone());
        dto.setEmail(c.getEmail());
        dto.setAddress(c.getAddress());
        dto.setVehicleCount(vehicleRepository.countByCustomerCustomerId(c.getCustomerId()));
        return dto;
    }
}
