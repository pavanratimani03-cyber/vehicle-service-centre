package com.workshop.jobcard.repository;

import com.workshop.jobcard.model.Vehicle;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface VehicleRepository extends JpaRepository<Vehicle, Long> {
    boolean existsByRegistrationNumberIgnoreCase(String registrationNumber);
    boolean existsByRegistrationNumberIgnoreCaseAndVehicleIdNot(String registrationNumber, Long vehicleId);
    boolean existsByCustomerCustomerId(Long customerId);
    long countByCustomerCustomerId(Long customerId);
    List<Vehicle> findByCustomerCustomerIdOrderByVehicleIdDesc(Long customerId);

    @Query("SELECT v FROM Vehicle v JOIN FETCH v.customer c WHERE " +
           "LOWER(v.registrationNumber) LIKE LOWER(CONCAT('%', :q, '%')) OR " +
           "LOWER(v.make) LIKE LOWER(CONCAT('%', :q, '%')) OR " +
           "LOWER(v.model) LIKE LOWER(CONCAT('%', :q, '%')) OR " +
           "LOWER(c.fullName) LIKE LOWER(CONCAT('%', :q, '%')) " +
           "ORDER BY v.vehicleId DESC")
    List<Vehicle> search(@Param("q") String query);

    @Query("SELECT v FROM Vehicle v JOIN FETCH v.customer ORDER BY v.vehicleId DESC")
    List<Vehicle> findAllWithCustomer();
}
