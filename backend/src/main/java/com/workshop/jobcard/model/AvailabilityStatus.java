package com.workshop.jobcard.model;

import com.fasterxml.jackson.annotation.JsonCreator;
import com.fasterxml.jackson.annotation.JsonValue;

public enum AvailabilityStatus {
    AVAILABLE("Available"),
    BUSY("Busy"),
    ON_LEAVE("On Leave"),
    INACTIVE("Inactive");

    private final String label;

    AvailabilityStatus(String label) {
        this.label = label;
    }

    @JsonValue
    public String getLabel() {
        return label;
    }

    @JsonCreator
    public static AvailabilityStatus fromValue(String value) {
        if (value == null) {
            return null;
        }
        String normalized = value.trim();
        for (AvailabilityStatus status : values()) {
            if (status.label.equalsIgnoreCase(normalized) || status.name().equalsIgnoreCase(normalized)) {
                return status;
            }
        }
        throw new IllegalArgumentException("Invalid availability status: " + value +
                ". Allowed: Available, Busy, On Leave, Inactive.");
    }
}
