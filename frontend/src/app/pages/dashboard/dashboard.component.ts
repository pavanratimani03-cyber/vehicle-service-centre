import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { JobCardService } from '../../services/job-card.service';
import { DashboardSummary, JOB_STATUSES } from '../../models/job-card.model';
import { StatusBadgeComponent } from '../../shared/status-badge/status-badge.component';
import { extractApiError } from '../../services/api-error.util';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule, StatusBadgeComponent],
  template: `
    <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
      <div>
        <h2 class="page-title mb-1">Workshop Dashboard</h2>
        <p class="text-muted mb-0 small">Live summary of vehicles, bookings, technicians, job statuses, and promised-date alerts.</p>
      </div>
      <div class="d-flex gap-2">
        <button class="btn btn-outline-secondary btn-sm" (click)="loadDashboard()" [disabled]="loading">
          <i class="bi bi-arrow-clockwise me-1"></i>Refresh
        </button>
        <a routerLink="/bookings" class="btn btn-outline-primary btn-sm">
          <i class="bi bi-calendar-plus me-1"></i>New Booking
        </a>
        <a routerLink="/job-cards" class="btn btn-primary btn-sm">
          <i class="bi bi-plus-circle me-1"></i>Job Cards
        </a>
      </div>
    </div>

    <div *ngIf="error" class="alert alert-danger d-flex align-items-center gap-2">
      <i class="bi bi-exclamation-octagon-fill"></i>
      <span>{{ error }}</span>
    </div>

    <div *ngIf="loading" class="text-center py-5">
      <div class="spinner-border text-primary" role="status"></div>
      <p class="text-muted small mt-2 mb-0">Loading workshop metrics from backend API...</p>
    </div>

    <ng-container *ngIf="!loading && summary">
      <!-- Top KPI Cards -->
      <div class="row g-3 mb-4">
        <div class="col-6 col-md-4 col-xl-2">
          <a routerLink="/customers" class="text-decoration-none">
            <div class="stat-card p-3 h-100">
              <div class="text-muted small fw-semibold">Customers</div>
              <div class="fs-3 fw-bold text-dark mt-1">{{ summary.totalCustomers }}</div>
              <div class="small text-primary mt-1"><i class="bi bi-people me-1"></i>Master records</div>
            </div>
          </a>
        </div>
        <div class="col-6 col-md-4 col-xl-2">
          <a routerLink="/vehicles" class="text-decoration-none">
            <div class="stat-card p-3 h-100">
              <div class="text-muted small fw-semibold">Vehicles</div>
              <div class="fs-3 fw-bold text-dark mt-1">{{ summary.totalVehicles }}</div>
              <div class="small text-primary mt-1"><i class="bi bi-car-front me-1"></i>Registered</div>
            </div>
          </a>
        </div>
        <div class="col-6 col-md-4 col-xl-2">
          <a routerLink="/bookings" class="text-decoration-none">
            <div class="stat-card p-3 h-100">
              <div class="text-muted small fw-semibold">Pending Bookings</div>
              <div class="fs-3 fw-bold text-dark mt-1">{{ summary.pendingBookings }}</div>
              <div class="small text-secondary mt-1">of {{ summary.totalBookings }} total</div>
            </div>
          </a>
        </div>
        <div class="col-6 col-md-4 col-xl-2">
          <a routerLink="/technicians" class="text-decoration-none">
            <div class="stat-card p-3 h-100">
              <div class="text-muted small fw-semibold">Available Techs</div>
              <div class="fs-3 fw-bold text-success mt-1">{{ summary.availableTechnicians }}</div>
              <div class="small text-secondary mt-1">of {{ summary.totalTechnicians }} total</div>
            </div>
          </a>
        </div>
        <div class="col-6 col-md-4 col-xl-2">
          <div class="stat-card p-3 h-100 border-danger-subtle">
            <div class="text-danger small fw-semibold">Overdue Jobs</div>
            <div class="fs-3 fw-bold text-danger mt-1">{{ summary.overdueJobs }}</div>
            <div class="small text-warning-emphasis mt-1">{{ summary.dueTodayJobs }} due today</div>
          </div>
        </div>
        <div class="col-6 col-md-4 col-xl-2">
          <a routerLink="/reports/completed" class="text-decoration-none">
            <div class="stat-card p-3 h-100">
              <div class="text-muted small fw-semibold">Active Estimate</div>
              <div class="fs-5 fw-bold text-dark mt-2">
                &#8377;{{ summary.activeLabourEstimateTotal | number:'1.2-2' }}
              </div>
              <div class="small text-success mt-1">
                Completed: &#8377;{{ summary.completedLabourEstimateTotal | number:'1.2-2' }}
              </div>
            </div>
          </a>
        </div>
      </div>

      <!-- Status Distribution & Alerts -->
      <div class="row g-4 mb-4">
        <div class="col-lg-5">
          <div class="app-card p-3 h-100">
            <div class="d-flex justify-content-between align-items-center mb-3">
              <h6 class="fw-bold mb-0"><i class="bi bi-bar-chart-steps me-2 text-primary"></i>Jobs by Status</h6>
              <span class="badge text-bg-light border">{{ summary.totalJobCards }} Total</span>
            </div>
            <div *ngFor="let status of statusOrder" class="mb-3">
              <div class="d-flex justify-content-between align-items-center small mb-1">
                <app-status-badge [status]="status"></app-status-badge>
                <span class="fw-semibold">{{ getStatusCount(status) }}</span>
              </div>
              <div class="progress" style="height: 8px;">
                <div
                  class="progress-bar"
                  [ngClass]="getProgressClass(status)"
                  [style.width.%]="getPercentage(status)"
                ></div>
              </div>
            </div>
          </div>
        </div>

        <div class="col-lg-7">
          <div class="app-card p-3 h-100">
            <div class="d-flex justify-content-between align-items-center mb-3">
              <h6 class="fw-bold mb-0">
                <i class="bi bi-alarm-fill me-2 text-danger"></i>Promised-Date Alerts (Overdue &amp; Next 2 Days)
              </h6>
              <span class="badge bg-danger-subtle text-danger border border-danger-subtle">{{ summary.promisedDateAlerts.length }} Alert(s)</span>
            </div>
            <div *ngIf="summary.promisedDateAlerts.length === 0" class="text-center text-muted py-4">
              <i class="bi bi-check-circle text-success fs-3 d-block mb-2"></i>
              No overdue or urgent job cards right now.
            </div>
            <div *ngIf="summary.promisedDateAlerts.length > 0" class="table-responsive">
              <table class="table table-sm table-hover align-middle mb-0">
                <thead>
                  <tr>
                    <th>Job Card</th>
                    <th>Vehicle</th>
                    <th>Promised Date</th>
                    <th>Status</th>
                    <th>Alert</th>
                    <th class="text-end">Action</th>
                  </tr>
                </thead>
                <tbody>
                  <tr *ngFor="let jc of summary.promisedDateAlerts">
                    <td><span class="code-chip">{{ jc.jobCardNumber }}</span></td>
                    <td>
                      <div class="fw-semibold small">{{ jc.registrationNumber }}</div>
                      <div class="text-muted small">{{ jc.customerName }}</div>
                    </td>
                    <td class="small">{{ jc.promisedDate }}</td>
                    <td><app-status-badge [status]="jc.jobStatus"></app-status-badge></td>
                    <td>
                      <span *ngIf="jc.overdue" class="badge text-bg-danger">Overdue</span>
                      <span *ngIf="!jc.overdue && jc.dueToday" class="badge text-bg-warning">Due Today</span>
                      <span *ngIf="!jc.overdue && !jc.dueToday" class="badge text-bg-info">Due Soon</span>
                    </td>
                    <td class="text-end">
                      <a [routerLink]="['/job-cards', jc.jobCardId]" class="btn btn-outline-primary btn-sm">Open</a>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      <!-- Recent Job Cards -->
      <div class="app-card p-3">
        <div class="d-flex justify-content-between align-items-center mb-3">
          <h6 class="fw-bold mb-0"><i class="bi bi-clock-history me-2 text-primary"></i>Recent Job Cards</h6>
          <a routerLink="/job-cards" class="btn btn-link btn-sm text-decoration-none p-0">View all job cards &rarr;</a>
        </div>
        <div *ngIf="summary.recentJobCards.length === 0" class="text-center text-muted py-3">
          No job cards found yet.
        </div>
        <div *ngIf="summary.recentJobCards.length > 0" class="table-responsive">
          <table class="table table-hover align-middle mb-0">
            <thead>
              <tr>
                <th>Job Card #</th>
                <th>Booking #</th>
                <th>Vehicle / Customer</th>
                <th>Technician</th>
                <th>Promised Date</th>
                <th class="text-end">Estimate</th>
                <th>Status</th>
                <th class="text-end">Details</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let jc of summary.recentJobCards">
                <td><span class="code-chip">{{ jc.jobCardNumber }}</span></td>
                <td class="small">{{ jc.bookingNumber }}</td>
                <td>
                  <div class="fw-semibold small">{{ jc.registrationNumber }} &middot; {{ jc.vehicleLabel }}</div>
                  <div class="text-muted small">{{ jc.customerName }}</div>
                </td>
                <td class="small">{{ jc.technicianName || 'Unassigned' }}</td>
                <td class="small">{{ jc.promisedDate }}</td>
                <td class="text-end small fw-semibold">&#8377;{{ jc.labourEstimate | number:'1.2-2' }}</td>
                <td><app-status-badge [status]="jc.jobStatus"></app-status-badge></td>
                <td class="text-end">
                  <a [routerLink]="['/job-cards', jc.jobCardId]" class="btn btn-outline-primary btn-sm">
                    <i class="bi bi-eye me-1"></i>View
                  </a>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </ng-container>
  `
})
export class DashboardComponent implements OnInit {
  summary: DashboardSummary | null = null;
  loading = false;
  error = '';
  readonly statusOrder = JOB_STATUSES;

  constructor(private readonly jobCardService: JobCardService) {}

  ngOnInit(): void {
    this.loadDashboard();
  }

  loadDashboard(): void {
    this.loading = true;
    this.error = '';
    this.jobCardService.getDashboardSummary().subscribe({
      next: (data) => {
        this.summary = data;
        this.loading = false;
      },
      error: (err) => {
        this.error = extractApiError(err);
        this.loading = false;
      }
    });
  }

  getStatusCount(status: string): number {
    return this.summary?.jobsByStatus?.[status] ?? 0;
  }

  getPercentage(status: string): number {
    const total = this.summary?.totalJobCards ?? 0;
    if (total === 0) return 0;
    return Math.round((this.getStatusCount(status) / total) * 100);
  }

  getProgressClass(status: string): string {
    switch (status) {
      case 'Open': return 'bg-primary';
      case 'In Progress': return 'bg-info';
      case 'On Hold': return 'bg-warning';
      case 'Completed': return 'bg-success';
      case 'Delivered': return 'bg-dark';
      default: return 'bg-secondary';
    }
  }
}
