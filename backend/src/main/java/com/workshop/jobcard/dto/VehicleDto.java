package com.workshop.jobcard.dto;

import com.workshop.jobcard.model.FuelType;
import jakarta.validation.constraints.*;

public class VehicleDto {
    private Long vehicleId;

    @NotBlank(message = "Registration number is required")
    @Size(min = 4, max = 20, message = "Registration number must be 4 to 20 characters")
    @Pattern(regexp = "^[A-Za-z0-9\\s-]+$", message = "Registration number may contain only letters, numbers, spaces, or hyphens")
    private String registrationNumber;

    @NotBlank(message = "Make is required")
    @Size(min = 2, max = 60, message = "Make must be 2 to 60 characters")
    private String make;

    @NotBlank(message = "Model is required")
    @Size(min = 1, max = 60, message = "Model must be 1 to 60 characters")
    private String model;

    @NotNull(message = "Year is required")
    @Min(value = 1950, message = "Year must be 1950 or later")
    @Max(value = 2100, message = "Year must be 2100 or earlier")
    private Integer year;

    @NotNull(message = "Fuel type is required")
    private FuelType fuelType;

    @NotNull(message = "Customer is required")
    private Long customerId;

    @NotNull(message = "Odometer reading is required")
    @Min(value = 0, message = "Odometer reading cannot be negative")
    @Max(value = 2000000, message = "Odometer reading looks invalid")
    private Integer odometerReading;

    // Read-only convenience fields for UI display
    private String customerName;
    private String customerCode;

    public Long getVehicleId() {
        return vehicleId;
    }

    public void setVehicleId(Long vehicleId) {
        this.vehicleId = vehicleId;
    }

    public String getRegistrationNumber() {
        return registrationNumber;
    }

    public void setRegistrationNumber(String registrationNumber) {
        this.registrationNumber = registrationNumber;
    }

    public String getMake() {
        return make;
    }

    public void setMake(String make) {
        this.make = make;
    }

    public String getModel() {
        return model;
    }

    public void setModel(String model) {
        this.model = model;
    }

    public Integer getYear() {
        return year;
    }

    public void setYear(Integer year) {
        this.year = year;
    }

    public FuelType getFuelType() {
        return fuelType;
    }

    public void setFuelType(FuelType fuelType) {
        this.fuelType = fuelType;
    }

    public Long getCustomerId() {
        return customerId;
    }

    public void setCustomerId(Long customerId) {
        this.customerId = customerId;
    }

    public Integer getOdometerReading() {
        return odometerReading;
    }

    public void setOdometerReading(Integer odometerReading) {
        this.odometerReading = odometerReading;
    }

    public String getCustomerName() {
        return customerName;
    }

    public void setCustomerName(String customerName) {
        this.customerName = customerName;
    }

    public String getCustomerCode() {
        return customerCode;
    }

    public void setCustomerCode(String customerCode) {
        this.customerCode = customerCode;
    }
}
