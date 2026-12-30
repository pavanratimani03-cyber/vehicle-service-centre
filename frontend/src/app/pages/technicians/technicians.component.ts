import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { TechnicianService } from '../../services/technician.service';
import { AVAILABILITY_STATUSES, Technician } from '../../models/technician.model';
import { StatusBadgeComponent } from '../../shared/status-badge/status-badge.component';
import { ConfirmDialogComponent } from '../../shared/confirm-dialog/confirm-dialog.component';
import { extractApiError } from '../../services/api-error.util';

@Component({
  selector: 'app-technicians',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, StatusBadgeComponent, ConfirmDialogComponent],
  template: `
    <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
      <div>
        <h2 class="page-title mb-1">Technicians</h2>
        <p class="text-muted small mb-0">Workshop technician directory, skill areas, availability, and active workload.</p>
      </div>
      <div class="d-flex gap-2">
        <input
          type="text"
          class="form-control form-control-sm"
          style="width: 240px;"
          placeholder="Search name, code, skill area..."
          [(ngModel)]="searchTerm"
          (keyup.enter)="loadTechnicians()"
        />
        <button class="btn btn-outline-secondary btn-sm" (click)="loadTechnicians()">Search</button>
        <button class="btn btn-primary btn-sm" (click)="resetForm()">
          <i class="bi bi-plus-lg me-1"></i>New Technician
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
            <i class="bi" [ngClass]="editingId ? 'bi-pencil-square text-warning' : 'bi-person-badge text-primary'"></i>
            <span class="ms-2">{{ editingId ? 'Edit Technician' : 'Add Technician' }}</span>
          </h6>

          <form [formGroup]="form" (ngSubmit)="onSubmit()" novalidate>
            <div class="mb-3">
              <label class="form-label small fw-semibold required-mark">Technician Code</label>
              <input type="text" class="form-control form-control-sm" formControlName="technicianCode" placeholder="e.g., TECH-06" [class.is-invalid]="isInvalid('technicianCode')" />
              <div class="invalid-feedback">Code required (3-20 chars, alphanumeric/hyphens).</div>
            </div>
            <div class="mb-3">
              <label class="form-label small fw-semibold required-mark">Full Name</label>
              <input type="text" class="form-control form-control-sm" formControlName="fullName" placeholder="Technician name" [class.is-invalid]="isInvalid('fullName')" />
              <div class="invalid-feedback">Name required (2-120 characters).</div>
            </div>
            <div class="mb-3">
              <label class="form-label small fw-semibold required-mark">Skill Area</label>
              <input type="text" class="form-control form-control-sm" formControlName="skillArea" placeholder="e.g., Brakes & Suspension" [class.is-invalid]="isInvalid('skillArea')" />
              <div class="invalid-feedback">Skill area is required.</div>
            </div>
            <div class="mb-3">
              <label class="form-label small fw-semibold required-mark">Phone</label>
              <input type="text" class="form-control form-control-sm" formControlName="phone" placeholder="e.g., 9900112238" [class.is-invalid]="isInvalid('phone')" />
              <div class="invalid-feedback">Valid phone number required.</div>
            </div>
            <div class="mb-3">
              <label class="form-label small fw-semibold required-mark">Availability Status</label>
              <select class="form-select form-select-sm" formControlName="availabilityStatus">
                <option *ngFor="let st of statuses" [ngValue]="st">{{ st }}</option>
              </select>
            </div>
            <div class="d-flex gap-2">
              <button type="submit" class="btn btn-primary btn-sm flex-grow-1" [disabled]="saving">
                {{ saving ? 'Saving...' : (editingId ? 'Update Technician' : 'Save Technician') }}
              </button>
              <button type="button" class="btn btn-outline-secondary btn-sm" (click)="resetForm()">Clear</button>
            </div>
          </form>
        </div>
      </div>

      <div class="col-lg-8">
        <div class="app-card p-3">
          <div class="d-flex justify-content-between align-items-center mb-3">
            <h6 class="fw-bold mb-0">Technician Roster</h6>
            <span class="badge text-bg-light border">{{ technicians.length }} record(s)</span>
          </div>

          <div *ngIf="loading" class="text-center py-4">
            <div class="spinner-border spinner-border-sm text-primary"></div>
            <span class="ms-2 small text-muted">Loading technicians...</span>
          </div>

          <div *ngIf="!loading && technicians.length === 0" class="text-center text-muted py-4">
            No technicians found.
          </div>

          <div *ngIf="!loading && technicians.length > 0" class="table-responsive">
            <table class="table table-hover align-middle mb-0">
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Name &amp; Skill Area</th>
                  <th>Phone</th>
                  <th class="text-center">Active Jobs</th>
                  <th>Availability</th>
                  <th class="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let t of technicians">
                  <td><span class="code-chip">{{ t.technicianCode }}</span></td>
                  <td>
                    <div class="fw-semibold">{{ t.fullName }}</div>
                    <div class="text-muted small">{{ t.skillArea }}</div>
                  </td>
                  <td class="small">{{ t.phone }}</td>
                  <td class="text-center">
                    <span class="badge rounded-pill" [ngClass]="(t.activeJobCount ?? 0) > 0 ? 'text-bg-primary' : 'text-bg-light border text-dark'">
                      {{ t.activeJobCount ?? 0 }}
                    </span>
                  </td>
                  <td><app-status-badge [status]="t.availabilityStatus"></app-status-badge></td>
                  <td class="text-end text-nowrap">
                    <button class="btn btn-outline-primary btn-sm me-1" (click)="editTechnician(t)" title="Edit">
                      <i class="bi bi-pencil"></i>
                    </button>
                    <button class="btn btn-outline-danger btn-sm" (click)="deleteTarget = t" title="Delete">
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
      title="Delete Technician"
      [message]="'Delete technician ' + (deleteTarget?.fullName || '') + '? Technicians assigned to active job cards cannot be deleted.'"
      (confirmed)="confirmDelete()"
      (cancelled)="deleteTarget = null"
    ></app-confirm-dialog>
  `
})
export class TechniciansComponent implements OnInit {
  technicians: Technician[] = [];
  readonly statuses = AVAILABILITY_STATUSES;
  searchTerm = '';
  loading = false;
  saving = false;
  submitted = false;
  editingId: number | null = null;
  deleteTarget: Technician | null = null;
  successMessage = '';
  errorMessage = '';
  form: FormGroup;

  constructor(private readonly fb: FormBuilder, private readonly technicianService: TechnicianService) {
    this.form = this.fb.group({
      technicianCode: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(20), Validators.pattern(/^[A-Za-z0-9-]+$/)]],
      fullName: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(120)]],
      skillArea: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(100)]],
      phone: ['', [Validators.required, Validators.pattern(/^[0-9+\-\s]{7,20}$/)]],
      availabilityStatus: ['Available', [Validators.required]]
    });
  }

  ngOnInit(): void {
    this.loadTechnicians();
  }

  loadTechnicians(): void {
    this.loading = true;
    this.errorMessage = '';
    this.technicianService.getAll(this.searchTerm).subscribe({
      next: (list) => {
        this.technicians = list;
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

  editTechnician(t: Technician): void {
    this.editingId = t.technicianId ?? null;
    this.submitted = false;
    this.successMessage = '';
    this.errorMessage = '';
    this.form.patchValue({
      technicianCode: t.technicianCode,
      fullName: t.fullName,
      skillArea: t.skillArea,
      phone: t.phone,
      availabilityStatus: t.availabilityStatus
    });
  }

  resetForm(): void {
    this.editingId = null;
    this.submitted = false;
    this.form.reset({ availabilityStatus: 'Available' });
  }

  onSubmit(): void {
    this.submitted = true;
    this.successMessage = '';
    this.errorMessage = '';
    if (this.form.invalid) return;

    this.saving = true;
    const payload: Technician = this.form.value;
    const req = this.editingId
      ? this.technicianService.update(this.editingId, payload)
      : this.technicianService.create(payload);

    req.subscribe({
      next: (saved) => {
        this.saving = false;
        this.successMessage = `Technician '${saved.fullName}' ${this.editingId ? 'updated' : 'created'} successfully.`;
        this.resetForm();
        this.loadTechnicians();
      },
      error: (err) => {
        this.saving = false;
        this.errorMessage = extractApiError(err);
      }
    });
  }

  confirmDelete(): void {
    if (!this.deleteTarget?.technicianId) return;
    const target = this.deleteTarget;
    this.deleteTarget = null;
    this.errorMessage = '';
    this.successMessage = '';

    this.technicianService.delete(target.technicianId!).subscribe({
      next: () => {
        this.successMessage = `Technician '${target.fullName}' deleted.`;
        if (this.editingId === target.technicianId) {
          this.resetForm();
        }
        this.loadTechnicians();
      },
      error: (err) => (this.errorMessage = extractApiError(err))
    });
  }
}
