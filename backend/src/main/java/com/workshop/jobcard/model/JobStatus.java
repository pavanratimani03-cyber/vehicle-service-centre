package com.workshop.jobcard.model;

import com.fasterxml.jackson.annotation.JsonCreator;
import com.fasterxml.jackson.annotation.JsonValue;

import java.util.EnumMap;
import java.util.EnumSet;
import java.util.Map;
import java.util.Set;

public enum JobStatus {
    OPEN("Open"),
    IN_PROGRESS("In Progress"),
    ON_HOLD("On Hold"),
    COMPLETED("Completed"),
    DELIVERED("Delivered");

    private static final Map<JobStatus, Set<JobStatus>> ALLOWED_TRANSITIONS = new EnumMap<>(JobStatus.class);

    static {
        ALLOWED_TRANSITIONS.put(OPEN, EnumSet.of(OPEN, IN_PROGRESS, ON_HOLD));
        ALLOWED_TRANSITIONS.put(IN_PROGRESS, EnumSet.of(IN_PROGRESS, ON_HOLD, COMPLETED));
        ALLOWED_TRANSITIONS.put(ON_HOLD, EnumSet.of(ON_HOLD, IN_PROGRESS, OPEN));
        ALLOWED_TRANSITIONS.put(COMPLETED, EnumSet.of(COMPLETED, DELIVERED));
        ALLOWED_TRANSITIONS.put(DELIVERED, EnumSet.of(DELIVERED));
    }

    private final String label;

    JobStatus(String label) {
        this.label = label;
    }

    @JsonValue
    public String getLabel() {
        return label;
    }

    public boolean canTransitionTo(JobStatus target) {
        return target != null && ALLOWED_TRANSITIONS.getOrDefault(this, EnumSet.noneOf(JobStatus.class)).contains(target);
    }

    public Set<JobStatus> getAllowedNextStatuses() {
        return ALLOWED_TRANSITIONS.getOrDefault(this, EnumSet.noneOf(JobStatus.class));
    }

    public boolean isDeletable() {
        return this != COMPLETED && this != DELIVERED;
    }

    @JsonCreator
    public static JobStatus fromValue(String value) {
        if (value == null) {
            return null;
        }
        String normalized = value.trim();
        for (JobStatus status : values()) {
            if (status.label.equalsIgnoreCase(normalized) || status.name().equalsIgnoreCase(normalized)) {
                return status;
            }
        }
        throw new IllegalArgumentException("Invalid job status: " + value +
                ". Allowed: Open, In Progress, On Hold, Completed, Delivered.");
    }
}
