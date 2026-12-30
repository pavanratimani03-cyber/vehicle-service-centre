package com.workshop.jobcard.model;

import com.fasterxml.jackson.annotation.JsonCreator;
import com.fasterxml.jackson.annotation.JsonValue;

public enum FuelType {
    PETROL("Petrol"),
    DIESEL("Diesel"),
    ELECTRIC("Electric"),
    HYBRID("Hybrid"),
    CNG("CNG");

    private final String label;

    FuelType(String label) {
        this.label = label;
    }

    @JsonValue
    public String getLabel() {
        return label;
    }

    @JsonCreator
    public static FuelType fromValue(String value) {
        if (value == null) {
            return null;
        }
        String normalized = value.trim();
        for (FuelType type : values()) {
            if (type.label.equalsIgnoreCase(normalized) || type.name().equalsIgnoreCase(normalized)) {
                return type;
            }
        }
        throw new IllegalArgumentException("Invalid fuel type: " + value + ". Allowed: Petrol, Diesel, Electric, Hybrid, CNG.");
    }
}
