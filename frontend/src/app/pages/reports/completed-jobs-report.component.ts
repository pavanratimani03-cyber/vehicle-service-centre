import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { JobCardService } from '../../services/job-card.service';
import { JobCard } from '../../models/job-card.model';
import { StatusBadgeComponent } from '../../shared/status-badge/status-badge.component';
import { extractApiError } from '../../services/api-error.util';

@Component({
  selector: 'app-completed-jobs-report',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, StatusBadgeComponent],
  template: `
    <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
      <div>
        <h2 class="page-title mb-1">Completed Jobs Report</h2>
        <p class="text-muted small mb-0">Summary of all Completed and Delivered service job cards and estimated labour charges.</p>
      </div>
      <div class="d-flex gap-2 no-print">
        <input
          type="text"
          class="form-control form-control-sm"
          style="width: 240px;"
          placeholder="Search job #, reg no, customer..."
          [(ngModel)]="searchTerm"
          (keyup.enter)="loadReport()"
        />
        <button class="btn btn-outline-secondary btn-sm" (click)="loadReport()">Filter</button>
        <button class="btn btn-primary btn-sm" (click)="printReport()">
          <i class="bi bi-printer me-1"></i>Print Report
        </button>
      </div>
    </div>

    <div *ngIf="errorMessage" class="alert alert-danger">{{ errorMessage }}</div>

    <div class="row g-3 mb-4">
      <div class="col-md-4">
        <div class="stat-card p-3">
          <div class="text-muted small fw-semibold">Completed &amp; Delivered Jobs</div>
          <div class="fs-3 fw-bold text-success mt-1">{{ jobs.length }}</div>
        </div>
      </div>
      <div class="col-md-4">
        <div class="stat-card p-3">
          <div class="text-muted small fw-semibold">Total Estimated Labour</div>
          <div class="fs-3 fw-bold text-dark mt-1">&#8377;{{ totalEstimate | number:'1.2-2' }}</div>
        </div>
      </div>
      <div class="col-md-4">
        <div class="stat-card p-3">
          <div class="text-muted small fw-semibold">Average Labour per Job</div>
          <div class="fs-3 fw-bold text-primary mt-1">&#8377;{{ averageEstimate | number:'1.2-2' }}</div>
        </div>
      </div>
    </div>

    <div class="app-card p-3">
      <div *ngIf="loading" class="text-center py-4">
        <div class="spinner-border spinner-border-sm text-primary"></div>
        <span class="ms-2 small text-muted">Loading report...</span>
      </div>

      <div *ngIf="!loading && jobs.length === 0" class="text-center text-muted py-4">
        No completed or delivered job cards found.
      </div>

      <div *ngIf="!loading && jobs.length > 0" class="table-responsive">
        <table class="table table-hover align-middle mb-0">
          <thead>
            <tr>
              <th>Job Card #</th>
              <th>Vehicle &amp; Customer</th>
              <th>Technician</th>
              <th>Promised Date</th>
              <th>Status</th>
              <th>Completion Notes</th>
              <th class="text-end">Labour Estimate</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let jc of jobs">
              <td>
                <a [routerLink]="['/job-cards', jc.jobCardId]" class="code-chip text-decoration-none">
                  {{ jc.jobCardNumber }}
                </a>
                <div class="text-muted small mt-1">{{ jc.bookingNumber }}</div>
              </td>
              <td class="small">
                <div class="fw-semibold">{{ jc.registrationNumber }} &middot; {{ jc.vehicleLabel }}</div>
                <div class="text-muted">{{ jc.customerName }}</div>
              </td>
              <td class="small">{{ jc.technicianName || 'Unassigned' }}</td>
              <td class="small">{{ jc.promisedDate }}</td>
              <td><app-status-badge [status]="jc.jobStatus"></app-status-badge></td>
              <td class="small notes-pre" style="max-width: 280px;">{{ jc.completionNotes || '—' }}</td>
              <td class="text-end fw-semibold">&#8377;{{ jc.labourEstimate | number:'1.2-2' }}</td>
            </tr>
          </tbody>
          <tfoot>
            <tr class="table-light fw-bold">
              <td colspan="6" class="text-end">Total Estimated Labour Charges:</td>
              <td class="text-end">&#8377;{{ totalEstimate | number:'1.2-2' }}</td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  `
})
export class CompletedJobsReportComponent implements OnInit {
  jobs: JobCard[] = [];
  searchTerm = '';
  loading = false;
  errorMessage = '';

  constructor(private readonly jobCardService: JobCardService) {}

  get totalEstimate(): number {
    return this.jobs.reduce((sum, j) => sum + Number(j.labourEstimate || 0), 0);
  }

  get averageEstimate(): number {
    return this.jobs.length === 0 ? 0 : this.totalEstimate / this.jobs.length;
  }

  ngOnInit(): void {
    this.loadReport();
  }

  loadReport(): void {
    this.loading = true;
    this.errorMessage = '';
    this.jobCardService.getCompletedReport(this.searchTerm).subscribe({
      next: (list) => {
        this.jobs = list;
        this.loading = false;
      },
      error: (err) => {
        this.errorMessage = extractApiError(err);
        this.loading = false;
      }
    });
  }

  printReport(): void {
    window.print();
  }
}
