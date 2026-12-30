package com.workshop.jobcard;

import com.workshop.jobcard.model.JobStatus;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class JobCardServiceRulesTest {

    @Test
    void openCanMoveToInProgressOrOnHoldOnly() {
        assertTrue(JobStatus.OPEN.canTransitionTo(JobStatus.IN_PROGRESS));
        assertTrue(JobStatus.OPEN.canTransitionTo(JobStatus.ON_HOLD));
        assertFalse(JobStatus.OPEN.canTransitionTo(JobStatus.COMPLETED));
        assertFalse(JobStatus.OPEN.canTransitionTo(JobStatus.DELIVERED));
    }

    @Test
    void inProgressCanMoveToCompletedOrOnHold() {
        assertTrue(JobStatus.IN_PROGRESS.canTransitionTo(JobStatus.COMPLETED));
        assertTrue(JobStatus.IN_PROGRESS.canTransitionTo(JobStatus.ON_HOLD));
        assertFalse(JobStatus.IN_PROGRESS.canTransitionTo(JobStatus.OPEN));
        assertFalse(JobStatus.IN_PROGRESS.canTransitionTo(JobStatus.DELIVERED));
    }

    @Test
    void completedAndDeliveredCannotBeDeleted() {
        assertTrue(JobStatus.OPEN.isDeletable());
        assertTrue(JobStatus.IN_PROGRESS.isDeletable());
        assertTrue(JobStatus.ON_HOLD.isDeletable());
        assertFalse(JobStatus.COMPLETED.isDeletable());
        assertFalse(JobStatus.DELIVERED.isDeletable());
    }

    @Test
    void deliveredIsTerminal() {
        assertTrue(JobStatus.DELIVERED.canTransitionTo(JobStatus.DELIVERED));
        assertFalse(JobStatus.DELIVERED.canTransitionTo(JobStatus.COMPLETED));
        assertFalse(JobStatus.DELIVERED.canTransitionTo(JobStatus.OPEN));
    }
}
