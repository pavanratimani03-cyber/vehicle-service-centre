import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { JobCardService } from '../../services/job-card.service';
import { ServiceBookingService } from '../../services/service-booking.service';
import { TechnicianService } from '../../services/technician.service';
import { JOB_STATUSES, JobCard } from '../../models/job-card.model';
import { ServiceBooking } from '../../models/service-booking.model';
import { Technician } from '../../models/technician.model';
import { StatusBadgeComponent } from '../../shared/status-badge/status-badge.component';
import { ConfirmDialogComponent } from '../../shared/confirm-dialog/confirm-dialog.component';
import { extractApiError } from '../../services/api-error.util';

@Component({
  selector: 'app-job-cards',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, RouterModule, StatusBadgeComponent, ConfirmDialogComponent],
  template: `
    <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
      <div>
        <h2 class="page-title mb-1">Job Cards</h2>
        <p class="text-muted small mb-0">Generate job cards from service bookings, allocate technicians, and track progress.</p>
      </div>
      <div class="d-flex flex-wrap gap-2">
        <select class="form-select form-select-sm" style="width: 150px;" [(ngModel)]="filterStatus" (change)="loadJobCards()">
          <option value="">All Statuses</option>
          <option *ngFor="let st of jobStatuses" [value]="st">{{ st }}</option>
        </select>
        <input
          type="text"
          class="form-control form-control-sm"
          style="width: 220px;"
          placeholder="Search job #, reg no, tech..."
          [(ngModel)]="searchTerm"
          (keyup.enter)="loadJobCards()"
        />
        <button class="btn btn-outline-secondary btn-sm" (click)="loadJobCards()">Search</button>
      </div>
    </div>

    <div *ngIf="successMessage" class="alert alert-success alert-dismissible fade show">
      <i class="bi bi-check-circle-fill me-2"></i>{{ successMessage }}
      <button type="button" class="btn-close" (click)="successMessage = ''"></button>
    </div>
    <div *ngIf="errorMessage" class="alert alert-danger alert-dismissible fade show">
      <i class="bi bi-exclamation-octagon-fill me-2"></i>{{ errorMessage }}
      <button type="button" class="btn-close" (click)="errorMessage = ''"></button>
    </div>

    <div class="row g-4">
      <!-- Create Job Card Form -->
      <div class="col-lg-4">
        <div class="app-card p-3">
          <h6 class="fw-bold mb-3">
            <i class="bi bi-clipboard-plus text-primary me-2"></i>Open New Job Card
          </h6>

          <form [formGroup]="form" (ngSubmit)="onCreate()" novalidate>
            <div class="mb-3">
              <label class="form-label small fw-semibold required-mark">Job Card Number</label>
              <input type="text" class="form-control form-control-sm" formControlName="jobCardNumber" placeholder="e.g., JC-2026-0005" [class.is-invalid]="isInvalid('jobCardNumber')" />
              <div class="invalid-feedback">Required (3-25 alphanumeric/hyphen chars).</div>
            </div>

            <div class="mb-3">
              <label class="form-label small fw-semibold required-mark">Service Booking (1:1)</label>
              <select class="form-select form-select-sm" formControlName="bookingId" [class.is-invalid]="isInvalid('bookingId')">
                <option [ngValue]="null">-- Select Eligible Booking --</option>
                <option *ngFor="let b of eligibleBookings" [ngValue]="b.bookingId">
                  {{ b.bookingNumber }} &middot; {{ b.registrationNumber }} ({{ b.customerName }})
                </option>
              </select>
              <div class="invalid-feedback">Select an eligible service booking.</div>
              <div class="form-text small" *ngIf="eligibleBookings.length === 0">
                All active bookings already have job cards. Create a new booking first.
              </div>
            </div>

            <div class="mb-3">
              <label class="form-label small fw-semibold">Allocate Technician (Optional)</label>
              <select class="form-select form-select-sm" formControlName="technicianId">
                <option [ngValue]="null">-- Unassigned --</option>
                <option *ngFor="let t of activeTechnicians" [ngValue]="t.technicianId">
                  {{ t.fullName }} ({{ t.skillArea }} - {{ t.availabilityStatus }})
                </option>
              </select>
            </div>

            <div class="row g-2 mb-3">
              <div class="col-6">
                <label class="form-label small fw-semibold required-mark">Promised Date</label>
                <input type="date" class="form-control form-control-sm" formControlName="promisedDate" [class.is-invalid]="isInvalid('promisedDate')" />
                <div class="invalid-feedback">Promised date required.</div>
              </div>
              <div class="col-6">
                <label class="form-label small fw-semibold required-mark">Labour Estimate (&#8377;)</label>
                <input type="number" step="0.01" min="0" class="form-control form-control-sm" formControlName="labourEstimate" [class.is-invalid]="isInvalid('labourEstimate')" />
                <div class="invalid-feedback">Must be 0 or positive.</div>
              </div>
            </div>

            <div class="mb-3">
              <label class="form-label small fw-semibold">Service Tasks &amp; Notes</label>
              <textarea rows="3" class="form-control form-control-sm" formControlName="completionNotes" placeholder="List planned tasks and labour breakdown..."></textarea>
            </div>

            <div class="d-flex gap-2">
              <button type="submit" class="btn btn-primary btn-sm flex-grow-1" [disabled]="saving">
                {{ saving ? 'Creating...' : 'Create Job Card' }}
              </button>
              <button type="button" class="btn btn-outline-secondary btn-sm" (click)="resetForm()">Clear</button>
            </div>
          </form>
        </div>
      </div>

      <!-- Job Cards List -->
      <div class="col-lg-8">
        <div class="app-card p-3">
          <div class="d-flex justify-content-between align-items-center mb-3">
            <h6 class="fw-bold mb-0">Active &amp; Historical Job Cards</h6>
            <span class="badge text-bg-light border">{{ jobCards.length }} record(s)</span>
          </div>

          <div *ngIf="loading" class="text-center py-4">
            <div class="spinner-border spinner-border-sm text-primary"></div>
            <span class="ms-2 small text-muted">Loading job cards...</span>
          </div>

          <div *ngIf="!loading && jobCards.length === 0" class="text-center text-muted py-4">
            No job cards match the current filter.
          </div>

          <div *ngIf="!loading && jobCards.length > 0" class="table-responsive">
            <table class="table table-hover align-middle mb-0">
              <thead>
                <tr>
                  <th>Job Card</th>
                  <th>Vehicle / Booking</th>
                  <th>Technician</th>
                  <th>Promised</th>
                  <th class="text-end">Estimate</th>
                  <th>Status</th>
                  <th class="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let jc of jobCards">
                  <td>
                    <a [routerLink]="['/job-cards', jc.jobCardId]" class="code-chip text-decoration-none">
                      {{ jc.jobCardNumber }}
                    </a>
                    <div *ngIf="jc.overdue" class="mt-1"><span class="badge text-bg-danger">Overdue</span></div>
                    <div *ngIf="!jc.overdue && jc.dueToday" class="mt-1"><span class="badge text-bg-warning">Due Today</span></div>
                  </td>
                  <td class="small">
                    <div class="fw-semibold">{{ jc.registrationNumber }}</div>
                    <div class="text-muted">{{ jc.customerName }} &middot; {{ jc.bookingNumber }}</div>
                  </td>
                  <td class="small">{{ jc.technicianName || 'Unassigned' }}</td>
                  <td class="small">{{ jc.promisedDate }}</td>
                  <td class="text-end small fw-semibold">&#8377;{{ jc.labourEstimate | number:'1.2-2' }}</td>
                  <td><app-status-badge [status]="jc.jobStatus"></app-status-badge></td>
                  <td class="text-end text-nowrap">
                    <a [routerLink]="['/job-cards', jc.jobCardId]" class="btn btn-outline-primary btn-sm me-1" title="Open Details">
                      <i class="bi bi-eye"></i>
                    </a>
                    <button
                      class="btn btn-outline-danger btn-sm"
                      [disabled]="jc.jobStatus === 'Completed' || jc.jobStatus === 'Delivered'"
                      [title]="(jc.jobStatus === 'Completed' || jc.jobStatus === 'Delivered') ? 'Completed/Delivered job cards cannot be deleted' : 'Delete'"
                      (click)="deleteTarget = jc"
                    >
                      <i class="bi bi-trash"></i>
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>

    <app-confirm-dialog
      [visible]="!!deleteTarget"
      title="Delete Job Card"
      [message]="'Delete job card ' + (deleteTarget?.jobCardNumber || '') + '? Its linked booking will revert to Confirmed status.'"
      (confirmed)="confirmDelete()"
      (cancelled)="deleteTarget = null"
    ></app-confirm-dialog>
  `
})
export class JobCardsComponent implements OnInit {
  jobCards: JobCard[] = [];
  bookings: ServiceBooking[] = [];
  technicians: Technician[] = [];
  readonly jobStatuses = JOB_STATUSES;

  searchTerm = '';
  filterStatus = '';
  loading = false;
  saving = false;
  submitted = false;
  deleteTarget: JobCard | null = null;
  successMessage = '';
  errorMessage = '';
  form: FormGroup;

  constructor(
    private readonly fb: FormBuilder,
    private readonly jobCardService: JobCardService,
    private readonly bookingService: ServiceBookingService,
    private readonly technicianService: TechnicianService,
    private readonly route: ActivatedRoute
  ) {
    this.form = this.fb.group({
      jobCardNumber: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(25), Validators.pattern(/^[A-Za-z0-9-]+$/)]],
      bookingId: [null, [Validators.required]],
      technicianId: [null],
      promisedDate: [this.defaultPromisedDate(), [Validators.required]],
      labourEstimate: [0, [Validators.required, Validators.min(0)]],
      completionNotes: ['']
    });
  }

  get eligibleBookings(): ServiceBooking[] {
    return this.bookings.filter((b) => !b.jobCardId && b.bookingStatus !== 'Cancelled');
  }

  get activeTechnicians(): Technician[] {
    return this.technicians.filter((t) => t.availabilityStatus !== 'Inactive');
  }

  ngOnInit(): void {
    const preselect = this.route.snapshot.queryParamMap.get('bookingId');
    if (preselect && !Number.isNaN(Number(preselect))) {
      this.form.patchValue({ bookingId: Number(preselect) });
    }
    this.loadLookups();
    this.loadJobCards();
  }

  loadLookups(): void {
    this.bookingService.getAll().subscribe({
      next: (list) => (this.bookings = list),
      error: (err) => (this.errorMessage = extractApiError(err))
    });
    this.technicianService.getAll().subscribe({
      next: (list) => (this.technicians = list),
      error: (err) => (this.errorMessage = extractApiError(err))
    });
  }

  loadJobCards(): void {
    this.loading = true;
    this.errorMessage = '';
    this.jobCardService.getAll(this.searchTerm, this.filterStatus).subscribe({
      next: (list) => {
        this.jobCards = list;
        this.loading = false;
      },
      error: (err) => {
        this.errorMessage = extractApiError(err);
        this.loading = false;
      }
    });
  }

  isInvalid(field: string): boolean {
    const ctrl = this.form.get(field);
    return !!(ctrl && ctrl.invalid && (ctrl.touched || ctrl.dirty || this.submitted));
  }

  resetForm(): void {
    this.submitted = false;
    this.form.reset({
      promisedDate: this.defaultPromisedDate(),
      labourEstimate: 0,
      technicianId: null
    });
  }

  onCreate(): void {
    this.submitted = true;
    this.successMessage = '';
    this.errorMessage = '';
    if (this.form.invalid) return;

    this.saving = true;
    const payload: JobCard = {
      ...this.form.value,
      labourEstimate: Number(this.form.value.labourEstimate),
      jobStatus: 'Open'
    };

    this.jobCardService.create(payload).subscribe({
      next: (created) => {
        this.saving = false;
        this.successMessage = `Job card '${created.jobCardNumber}' created successfully.`;
        this.resetForm();
        this.loadLookups();
        this.loadJobCards();
      },
      error: (err) => {
        this.saving = false;
        this.errorMessage = extractApiError(err);
      }
    });
  }

  confirmDelete(): void {
    if (!this.deleteTarget?.jobCardId) return;
    const target = this.deleteTarget;
    this.deleteTarget = null;
    this.errorMessage = '';
    this.successMessage = '';

    this.jobCardService.delete(target.jobCardId!).subscribe({
      next: () => {
        this.successMessage = `Job card '${target.jobCardNumber}' deleted.`;
        this.loadLookups();
        this.loadJobCards();
      },
      error: (err) => (this.errorMessage = extractApiError(err))
    });
  }

  private defaultPromisedDate(): string {
    const d = new Date();
    d.setDate(d.getDate() + 2);
    return d.toISOString().slice(0, 10);
  }
}
