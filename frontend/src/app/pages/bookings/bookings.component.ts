import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { ServiceBookingService } from '../../services/service-booking.service';
import { VehicleService } from '../../services/vehicle.service';
import { BOOKING_STATUSES, ServiceBooking } from '../../models/service-booking.model';
import { Vehicle } from '../../models/vehicle.model';
import { StatusBadgeComponent } from '../../shared/status-badge/status-badge.component';
import { ConfirmDialogComponent } from '../../shared/confirm-dialog/confirm-dialog.component';
import { extractApiError } from '../../services/api-error.util';

@Component({
  selector: 'app-bookings',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, RouterModule, StatusBadgeComponent, ConfirmDialogComponent],
  template: `
    <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
      <div>
        <h2 class="page-title mb-1">Service Bookings</h2>
        <p class="text-muted small mb-0">Schedule service appointments and convert eligible bookings into job cards (1:1 limit enforced).</p>
      </div>
      <div class="d-flex flex-wrap gap-2">
        <select class="form-select form-select-sm" style="width: 160px;" [(ngModel)]="filterStatus" (change)="loadBookings()">
          <option value="">All Statuses</option>
          <option *ngFor="let st of bookingStatuses" [value]="st">{{ st }}</option>
        </select>
        <input
          type="text"
          class="form-control form-control-sm"
          style="width: 220px;"
          placeholder="Search booking #, reg no..."
          [(ngModel)]="searchTerm"
          (keyup.enter)="loadBookings()"
        />
        <button class="btn btn-outline-secondary btn-sm" (click)="loadBookings()">Search</button>
        <button class="btn btn-primary btn-sm" (click)="resetForm()">
          <i class="bi bi-plus-lg me-1"></i>New Booking
        </button>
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
      <div class="col-lg-4">
        <div class="app-card p-3">
          <h6 class="fw-bold mb-3">
            <i class="bi" [ngClass]="editingId ? 'bi-pencil-square text-warning' : 'bi-calendar-plus text-primary'"></i>
            <span class="ms-2">{{ editingId ? 'Edit Service Booking' : 'Create Service Booking' }}</span>
          </h6>

          <form [formGroup]="form" (ngSubmit)="onSubmit()" novalidate>
            <div class="mb-3">
              <label class="form-label small fw-semibold required-mark">Booking Number</label>
              <input type="text" class="form-control form-control-sm" formControlName="bookingNumber" placeholder="e.g., BK-2026-0007" [class.is-invalid]="isInvalid('bookingNumber')" />
              <div class="invalid-feedback">Booking number required (3-25 alphanumeric/hyphen chars).</div>
            </div>

            <div class="mb-3">
              <label class="form-label small fw-semibold required-mark">Vehicle</label>
              <select class="form-select form-select-sm" formControlName="vehicleId" [class.is-invalid]="isInvalid('vehicleId')">
                <option [ngValue]="null">-- Select Vehicle --</option>
                <option *ngFor="let v of vehicles" [ngValue]="v.vehicleId">
                  {{ v.registrationNumber }} &middot; {{ v.make }} {{ v.model }} ({{ v.customerName }})
                </option>
              </select>
              <div class="invalid-feedback">Please select a vehicle.</div>
            </div>

            <div class="mb-3">
              <label class="form-label small fw-semibold required-mark">Preferred Service Date</label>
              <input type="date" class="form-control form-control-sm" formControlName="preferredDate" [class.is-invalid]="isInvalid('preferredDate')" />
              <div class="invalid-feedback">Preferred date is required.</div>
            </div>

            <div class="mb-3">
              <label class="form-label small fw-semibold required-mark">Booking Status</label>
              <select class="form-select form-select-sm" formControlName="bookingStatus">
                <option *ngFor="let st of bookingStatuses" [ngValue]="st">{{ st }}</option>
              </select>
            </div>

            <div class="mb-3">
              <label class="form-label small fw-semibold required-mark">Complaint / Service Request</label>
              <textarea rows="3" class="form-control form-control-sm" formControlName="complaint" placeholder="Describe issue or requested service..." [class.is-invalid]="isInvalid('complaint')"></textarea>
              <div class="invalid-feedback">Complaint description is required (5-2000 chars).</div>
            </div>

            <div class="d-flex gap-2">
              <button type="submit" class="btn btn-primary btn-sm flex-grow-1" [disabled]="saving">
                {{ saving ? 'Saving...' : (editingId ? 'Update Booking' : 'Save Booking') }}
              </button>
              <button type="button" class="btn btn-outline-secondary btn-sm" (click)="resetForm()">Clear</button>
            </div>
          </form>
        </div>
      </div>

      <div class="col-lg-8">
        <div class="app-card p-3">
          <div class="d-flex justify-content-between align-items-center mb-3">
            <h6 class="fw-bold mb-0">Booking Schedule</h6>
            <span class="badge text-bg-light border">{{ bookings.length }} record(s)</span>
          </div>

          <div *ngIf="loading" class="text-center py-4">
            <div class="spinner-border spinner-border-sm text-primary"></div>
            <span class="ms-2 small text-muted">Loading bookings...</span>
          </div>

          <div *ngIf="!loading && bookings.length === 0" class="text-center text-muted py-4">
            No bookings found.
          </div>

          <div *ngIf="!loading && bookings.length > 0" class="table-responsive">
            <table class="table table-hover align-middle mb-0">
              <thead>
                <tr>
                  <th>Booking #</th>
                  <th>Vehicle &amp; Owner</th>
                  <th>Preferred Date</th>
                  <th>Status</th>
                  <th>Job Card</th>
                  <th class="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let b of bookings">
                  <td>
                    <span class="code-chip">{{ b.bookingNumber }}</span>
                    <div class="text-muted small mt-1" style="max-width: 190px;">{{ b.complaint }}</div>
                  </td>
                  <td class="small">
                    <div class="fw-semibold">{{ b.registrationNumber }}</div>
                    <div class="text-muted">{{ b.vehicleLabel }}</div>
                    <div class="text-muted">{{ b.customerName }}</div>
                  </td>
                  <td class="small">{{ b.preferredDate }}</td>
                  <td><app-status-badge [status]="b.bookingStatus"></app-status-badge></td>
                  <td class="small">
                    <a *ngIf="b.jobCardId" [routerLink]="['/job-cards', b.jobCardId]" class="code-chip text-decoration-none">
                      {{ b.jobCardNumber }}
                    </a>
                    <a
                      *ngIf="!b.jobCardId && b.bookingStatus !== 'Cancelled'"
                      [routerLink]="['/job-cards']"
                      [queryParams]="{ bookingId: b.bookingId }"
                      class="btn btn-success btn-sm"
                    >
                      <i class="bi bi-clipboard-plus me-1"></i>Convert
                    </a>
                    <span *ngIf="!b.jobCardId && b.bookingStatus === 'Cancelled'" class="text-muted">Cancelled</span>
                  </td>
                  <td class="text-end text-nowrap">
                    <button class="btn btn-outline-primary btn-sm me-1" (click)="editBooking(b)" title="Edit">
                      <i class="bi bi-pencil"></i>
                    </button>
                    <button class="btn btn-outline-danger btn-sm" (click)="deleteTarget = b" title="Delete">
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
      title="Delete Service Booking"
      [message]="'Delete booking ' + (deleteTarget?.bookingNumber || '') + '? Bookings with a linked job card cannot be deleted.'"
      (confirmed)="confirmDelete()"
      (cancelled)="deleteTarget = null"
    ></app-confirm-dialog>
  `
})
export class BookingsComponent implements OnInit {
  bookings: ServiceBooking[] = [];
  vehicles: Vehicle[] = [];
  readonly bookingStatuses = BOOKING_STATUSES;
  searchTerm = '';
  filterStatus = '';
  loading = false;
  saving = false;
  submitted = false;
  editingId: number | null = null;
  deleteTarget: ServiceBooking | null = null;
  successMessage = '';
  errorMessage = '';
  form: FormGroup;

  constructor(
    private readonly fb: FormBuilder,
    private readonly bookingService: ServiceBookingService,
    private readonly vehicleService: VehicleService
  ) {
    this.form = this.fb.group({
      bookingNumber: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(25), Validators.pattern(/^[A-Za-z0-9-]+$/)]],
      vehicleId: [null, [Validators.required]],
      preferredDate: [this.todayIso(), [Validators.required]],
      bookingStatus: ['Scheduled', [Validators.required]],
      complaint: ['', [Validators.required, Validators.minLength(5), Validators.maxLength(2000)]]
    });
  }

  ngOnInit(): void {
    this.loadVehicles();
    this.loadBookings();
  }

  loadVehicles(): void {
    this.vehicleService.getAll().subscribe({
      next: (list) => (this.vehicles = list),
      error: (err) => (this.errorMessage = extractApiError(err))
    });
  }

  loadBookings(): void {
    this.loading = true;
    this.errorMessage = '';
    this.bookingService.getAll(this.searchTerm, this.filterStatus).subscribe({
      next: (list) => {
        this.bookings = list;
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

  editBooking(b: ServiceBooking): void {
    this.editingId = b.bookingId ?? null;
    this.submitted = false;
    this.successMessage = '';
    this.errorMessage = '';
    this.form.patchValue({
      bookingNumber: b.bookingNumber,
      vehicleId: b.vehicleId,
      preferredDate: b.preferredDate,
      bookingStatus: b.bookingStatus,
      complaint: b.complaint
    });
  }

  resetForm(): void {
    this.editingId = null;
    this.submitted = false;
    this.form.reset({
      preferredDate: this.todayIso(),
      bookingStatus: 'Scheduled'
    });
  }

  onSubmit(): void {
    this.submitted = true;
    this.successMessage = '';
    this.errorMessage = '';
    if (this.form.invalid) return;

    this.saving = true;
    const payload: ServiceBooking = this.form.value;
    const req = this.editingId
      ? this.bookingService.update(this.editingId, payload)
      : this.bookingService.create(payload);

    req.subscribe({
      next: (saved) => {
        this.saving = false;
        this.successMessage = `Booking '${saved.bookingNumber}' ${this.editingId ? 'updated' : 'created'} successfully.`;
        this.resetForm();
        this.loadBookings();
      },
      error: (err) => {
        this.saving = false;
        this.errorMessage = extractApiError(err);
      }
    });
  }

  confirmDelete(): void {
    if (!this.deleteTarget?.bookingId) return;
    const target = this.deleteTarget;
    this.deleteTarget = null;
    this.errorMessage = '';
    this.successMessage = '';

    this.bookingService.delete(target.bookingId!).subscribe({
      next: () => {
        this.successMessage = `Booking '${target.bookingNumber}' deleted.`;
        if (this.editingId === target.bookingId) {
          this.resetForm();
        }
        this.loadBookings();
      },
      error: (err) => (this.errorMessage = extractApiError(err))
    });
  }

  private todayIso(): string {
    return new Date().toISOString().slice(0, 10);
  }
}
