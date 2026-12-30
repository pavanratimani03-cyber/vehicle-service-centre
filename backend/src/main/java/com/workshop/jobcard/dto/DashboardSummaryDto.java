package com.workshop.jobcard.dto;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

public class DashboardSummaryDto {
    private long totalCustomers;
    private long totalVehicles;
    private long totalBookings;
    private long pendingBookings;
    private long totalJobCards;
    private long openJobs;
    private long inProgressJobs;
    private long onHoldJobs;
    private long completedJobs;
    private long deliveredJobs;
    private long overdueJobs;
    private long dueTodayJobs;
    private long availableTechnicians;
    private long totalTechnicians;
    private BigDecimal activeLabourEstimateTotal;
    private BigDecimal completedLabourEstimateTotal;
    private Map<String, Long> jobsByStatus;
    private List<JobCardDto> promisedDateAlerts;
    private List<JobCardDto> recentJobCards;

    public long getTotalCustomers() {
        return totalCustomers;
    }

    public void setTotalCustomers(long totalCustomers) {
        this.totalCustomers = totalCustomers;
    }

    public long getTotalVehicles() {
        return totalVehicles;
    }

    public void setTotalVehicles(long totalVehicles) {
        this.totalVehicles = totalVehicles;
    }

    public long getTotalBookings() {
        return totalBookings;
    }

    public void setTotalBookings(long totalBookings) {
        this.totalBookings = totalBookings;
    }

    public long getPendingBookings() {
        return pendingBookings;
    }

    public void setPendingBookings(long pendingBookings) {
        this.pendingBookings = pendingBookings;
    }

    public long getTotalJobCards() {
        return totalJobCards;
    }

    public void setTotalJobCards(long totalJobCards) {
        this.totalJobCards = totalJobCards;
    }

    public long getOpenJobs() {
        return openJobs;
    }

    public void setOpenJobs(long openJobs) {
        this.openJobs = openJobs;
    }

    public long getInProgressJobs() {
        return inProgressJobs;
    }

    public void setInProgressJobs(long inProgressJobs) {
        this.inProgressJobs = inProgressJobs;
    }

    public long getOnHoldJobs() {
        return onHoldJobs;
    }

    public void setOnHoldJobs(long onHoldJobs) {
        this.onHoldJobs = onHoldJobs;
    }

    public long getCompletedJobs() {
        return completedJobs;
    }

    public void setCompletedJobs(long completedJobs) {
        this.completedJobs = completedJobs;
    }

    public long getDeliveredJobs() {
        return deliveredJobs;
    }

    public void setDeliveredJobs(long deliveredJobs) {
        this.deliveredJobs = deliveredJobs;
    }

    public long getOverdueJobs() {
        return overdueJobs;
    }

    public void setOverdueJobs(long overdueJobs) {
        this.overdueJobs = overdueJobs;
    }

    public long getDueTodayJobs() {
        return dueTodayJobs;
    }

    public void setDueTodayJobs(long dueTodayJobs) {
        this.dueTodayJobs = dueTodayJobs;
    }

    public long getAvailableTechnicians() {
        return availableTechnicians;
    }

    public void setAvailableTechnicians(long availableTechnicians) {
        this.availableTechnicians = availableTechnicians;
    }

    public long getTotalTechnicians() {
        return totalTechnicians;
    }

    public void setTotalTechnicians(long totalTechnicians) {
        this.totalTechnicians = totalTechnicians;
    }

    public BigDecimal getActiveLabourEstimateTotal() {
        return activeLabourEstimateTotal;
    }

    public void setActiveLabourEstimateTotal(BigDecimal activeLabourEstimateTotal) {
        this.activeLabourEstimateTotal = activeLabourEstimateTotal;
    }

    public BigDecimal getCompletedLabourEstimateTotal() {
        return completedLabourEstimateTotal;
    }

    public void setCompletedLabourEstimateTotal(BigDecimal completedLabourEstimateTotal) {
        this.completedLabourEstimateTotal = completedLabourEstimateTotal;
    }

    public Map<String, Long> getJobsByStatus() {
        return jobsByStatus;
    }

    public void setJobsByStatus(Map<String, Long> jobsByStatus) {
        this.jobsByStatus = jobsByStatus;
    }

    public List<JobCardDto> getPromisedDateAlerts() {
        return promisedDateAlerts;
    }

    public void setPromisedDateAlerts(List<JobCardDto> promisedDateAlerts) {
        this.promisedDateAlerts = promisedDateAlerts;
    }

    public List<JobCardDto> getRecentJobCards() {
        return recentJobCards;
    }

    public void setRecentJobCards(List<JobCardDto> recentJobCards) {
        this.recentJobCards = recentJobCards;
    }
}
