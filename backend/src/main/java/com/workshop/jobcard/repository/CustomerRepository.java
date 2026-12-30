package com.workshop.jobcard.repository;

import com.workshop.jobcard.model.Customer;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface CustomerRepository extends JpaRepository<Customer, Long> {
    boolean existsByCustomerCodeIgnoreCase(String customerCode);
    boolean existsByEmailIgnoreCase(String email);
    boolean existsByCustomerCodeIgnoreCaseAndCustomerIdNot(String customerCode, Long customerId);
    boolean existsByEmailIgnoreCaseAndCustomerIdNot(String email, Long customerId);

    @Query("SELECT c FROM Customer c WHERE " +
           "LOWER(c.customerCode) LIKE LOWER(CONCAT('%', :q, '%')) OR " +
           "LOWER(c.fullName) LIKE LOWER(CONCAT('%', :q, '%')) OR " +
           "LOWER(c.phone) LIKE LOWER(CONCAT('%', :q, '%')) OR " +
           "LOWER(c.email) LIKE LOWER(CONCAT('%', :q, '%'))")
    List<Customer> search(@Param("q") String query);
}
