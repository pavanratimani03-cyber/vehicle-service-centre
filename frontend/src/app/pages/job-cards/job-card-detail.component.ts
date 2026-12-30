import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { JobCardService } from '../../services/job-card.service';
import { TechnicianService } from '../../services/technician.service';
import { JobCard, JobStatus } from '../../models/job-card.model';
import { Technician } from '../../models/technician.model';
import { StatusBadgeComponent } from '../../shared/status-badge/status-badge.component';
import { ConfirmDialogComponent } from '../../shared/confirm-dialog/confirm-dialog.component';
import { extractApiError } from '../../services/api-error.util';

@Component({
  selector: 'app-job-card-detail',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule, StatusBadgeComponent, ConfirmDialogComponent],
  template: `
    <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4 no-print">
      <div>
        <a routerLink="/job-cards" class="text-decoration-none small text-muted">
          <i class="bi bi-arrow-left me-1"></i>Back to Job Cards
        </a>
        <h2 class="page-title mb-0 mt-1" *ngIf="jobCard">
          Job Card {{ jobCard.jobCardNumber }}
          <app-status-badge [status]="jobCard.jobStatus" class="ms-2 fs-6 align-middle"></app-status-badge>
        </h2>
      </div>
      <div class="d-flex gap-2" *ngIf="jobCard">
        <button class="btn btn-outline-secondary btn-sm" (click)="printPage()">
          <i class="bi bi-printer me-1"></i>Print Job Card
        </button>
        <button
          class="btn btn-outline-danger btn-sm"
          [disabled]="!isDeletable"
          [title]="isDeletable ? 'Delete Job Card' : 'Completed/Delivered job cards cannot be deleted'"
          (click)="showDeleteConfirm = true"
        >
          <i class="bi bi-trash me-1"></i>Delete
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

    <div *ngIf="loading" class="text-center py-5">
      <div class="spinner-border text-primary"></div>
      <p class="small text-muted mt-2">Loading job card details...</p>
    </div>

    <div *ngIf="!loading && jobCard" class="row g-4">
      <!-- Context summary card -->
      <div class="col-lg-5">
        <div class="app-card p-3 mb-4">
          <div class="d-flex justify-content-between align-items-center mb-3">
            <h6 class="fw-bold mb-0"><i class="bi bi-car-front me-2 text-primary"></i>Vehicle &amp; Customer</h6>
            <span *ngIf="jobCard.overdue" class="badge text-bg-danger">Overdue</span>
            <span *ngIf="!jobCard.overdue && jobCard.dueToday" class="badge text-bg-warning">Due Today</span>
          </div>

          <dl class="row small mb-0">
            <dt class="col-5 text-muted">Job Card #</dt>
            <dd class="col-7"><span class="code-chip">{{ jobCard.jobCardNumber }}</span></dd>

            <dt class="col-5 text-muted">Booking #</dt>
            <dd class="col-7">{{ jobCard.bookingNumber }}</dd>

            <dt class="col-5 text-muted">Registration #</dt>
            <dd class="col-7 fw-semibold">{{ jobCard.registrationNumber }}</dd>

            <dt class="col-5 text-muted">Vehicle</dt>
            <dd class="col-7">{{ jobCard.vehicleLabel }}</dd>

            <dt class="col-5 text-muted">Customer</dt>
            <dd class="col-7 fw-semibold">{{ jobCard.customerName }}</dd>

            <dt class="col-5 text-muted">Phone</dt>
            <dd class="col-7">{{ jobCard.customerPhone }}</dd>

            <dt class="col-5 text-muted">Opened Date</dt>
            <dd class="col-7">{{ jobCard.openedDate | date:'medium' }}</dd>

            <dt class="col-5 text-muted">Complaint</dt>
            <dd class="col-7 notes-pre">{{ jobCard.complaint }}</dd>
          </dl>
        </div>

        <div class="app-card p-3">
          <h6 class="fw-bold mb-2"><i class="bi bi-diagram-3 me-2 text-primary"></i>Controlled Status Workflow</h6>
          <p class="small text-muted mb-2">
            Open &rarr; In Progress / On Hold &rarr; Completed &rarr; Delivered
          </p>
          <div class="small">
            <strong>Allowed transitions from {{ jobCard.jobStatus }}:</strong>
            <div class="d-flex flex-wrap gap-1 mt-2">
              <app-status-badge *ngFor="let next of allowedStatuses" [status]="next"></app-status-badge>
            </div>
          </div>
          <p class="small text-muted mt-3 mb-0" *ngIf="!isDeletable">
            <i class="bi bi-lock-fill me-1"></i>
            This job card is <strong>{{ jobCard.jobStatus }}</strong> and is protected from deletion.
          </p>
        </div>
      </div>

      <!-- Editable Update Form -->
      <div class="col-lg-7">
        <div class="app-card p-4">
          <h6 class="fw-bold mb-3">
            <i class="bi bi-sliders me-2 text-primary"></i>Update Status, Allocation &amp; Estimate
          </h6>

          <form [formGroup]="form" (ngSubmit)="onSave()" novalidate>
            <div class="row g-3 mb-3">
              <div class="col-md-6">
                <label class="form-label small fw-semibold required-mark">Job Status</label>
                <select class="form-select form-select-sm" formControlName="jobStatus">
                  <option *ngFor="let st of allowedStatuses" [ngValue]="st">{{ st }}</option>
                </select>
                <div class="form-text small">Only permitted state transitions are shown.</div>
              </div>

              <div class="col-md-6">
                <label class="form-label small fw-semibold">Allocated Technician</label>
                <select class="form-select form-select-sm" formControlName="technicianId">
                  <option [ngValue]="null">-- Unassigned --</option>
                  <option *ngFor="let t of activeTechnicians" [ngValue]="t.technicianId">
                    {{ t.fullName }} ({{ t.skillArea }})
                  </option>
                </select>
              </div>
            </div>

            <div class="row g-3 mb-3">
              <div class="col-md-6">
                <label class="form-label small fw-semibold required-mark">Promised Date</label>
                <input
                  type="date"
                  class="form-control form-control-sm"
                  formControlName="promisedDate"
                  [class.is-invalid]="isInvalid('promisedDate')"
                />
                <div class="invalid-feedback">Promised date is required.</div>
              </div>

              <div class="col-md-6">
                <label class="form-label small fw-semibold required-mark">Labour Estimate (&#8377;)</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  class="form-control form-control-sm"
                  formControlName="labourEstimate"
                  [class.is-invalid]="isInvalid('labourEstimate')"
                />
                <div class="invalid-feedback">Estimate must be zero or a positive amount.</div>
              </div>
            </div>

            <div class="mb-3">
              <label class="form-label small fw-semibold">Service Tasks &amp; Completion Notes</label>
              <textarea
                rows="6"
                class="form-control form-control-sm"
                formControlName="completionNotes"
                placeholder="Record structured service tasks, status, labor breakdown, and completion remarks..."
              ></textarea>
              <div class="form-text small">
                Example: <code>Tasks: [DONE] Oil &amp; filter change (1500.00); [IN PROGRESS] Brake inspection (1200.00).</code>
              </div>
            </div>

            <div class="d-flex justify-content-between align-items-center pt-2 border-top no-print">
              <span class="small text-muted" *ngIf="jobCard.jobStatus === 'Delivered'">
                <i class="bi bi-check2-all text-success me-1"></i>Job card delivered (final status).
              </span>
              <div class="ms-auto d-flex gap-2">
                <button type="button" class="btn btn-outline-secondary btn-sm" (click)="loadDetail()">Reload</button>
                <button type="submit" class="btn btn-primary btn-sm" [disabled]="saving || jobCard.jobStatus === 'Delivered'">
                  {{ saving ? 'Saving Changes...' : 'Save Changes' }}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>

    <app-confirm-dialog
      [visible]="showDeleteConfirm"
      title="Delete Job Card"
      [message]="'Delete job card ' + (jobCard?.jobCardNumber || '') + '? Its linked booking will revert to Confirmed status.'"
      (confirmed)="confirmDelete()"
      (cancelled)="showDeleteConfirm = false"
    ></app-confirm-dialog>
  `
})
export class JobCardDetailComponent implements OnInit {
  jobCard: JobCard | null = null;
  technicians: Technician[] = [];
  jobCardId = 0;
  loading = false;
  saving = false;
  submitted = false;
  showDeleteConfirm = false;
  successMessage = '';
  errorMessage = '';
  form: FormGroup;

  constructor(
    private readonly route: ActivatedRoute,
    private readonly router: Router,
    private readonly fb: FormBuilder,
    private readonly jobCardService: JobCardService,
    private readonly technicianService: TechnicianService
  ) {
    this.form = this.fb.group({
      jobStatus: ['Open', [Validators.required]],
      technicianId: [null],
      promisedDate: ['', [Validators.required]],
      labourEstimate: [0, [Validators.required, Validators.min(0)]],
      completionNotes: ['']
    });
  }

  get allowedStatuses(): JobStatus[] {
    if (!this.jobCard) return [];
    return this.jobCard.allowedNextStatuses && this.jobCard.allowedNextStatuses.length > 0
      ? this.jobCard.allowedNextStatuses
      : [this.jobCard.jobStatus!];
  }

  get activeTechnicians(): Technician[] {
    return this.technicians.filter((t) => t.availabilityStatus !== 'Inactive');
  }

  get isDeletable(): boolean {
    return !!this.jobCard && this.jobCard.jobStatus !== 'Completed' && this.jobCard.jobStatus !== 'Delivered';
  }

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    this.jobCardId = Number(idParam);
    if (!this.jobCardId || Number.isNaN(this.jobCardId)) {
      this.errorMessage = 'Invalid job card ID.';
      return;
    }
    this.technicianService.getAll().subscribe({
      next: (list) => (this.technicians = list),
      error: (err) => (this.errorMessage = extractApiError(err))
    });
    this.loadDetail();
  }

  loadDetail(): void {
    this.loading = true;
    this.errorMessage = '';
    this.jobCardService.getById(this.jobCardId).subscribe({
      next: (jc) => {
        this.jobCard = jc;
        this.form.patchValue({
          jobStatus: jc.jobStatus,
          technicianId: jc.technicianId ?? null,
          promisedDate: jc.promisedDate,
          labourEstimate: jc.labourEstimate,
          completionNotes: jc.completionNotes ?? ''
        });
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

  onSave(): void {
    if (!this.jobCard) return;
    this.submitted = true;
    this.successMessage = '';
    this.errorMessage = '';
    if (this.form.invalid) return;

    this.saving = true;
    const payload: JobCard = {
      jobCardNumber: this.jobCard.jobCardNumber,
      bookingId: this.jobCard.bookingId,
      openedDate: this.jobCard.openedDate,
      technicianId: this.form.value.technicianId,
      promisedDate: this.form.value.promisedDate,
      labourEstimate: Number(this.form.value.labourEstimate),
      jobStatus: this.form.value.jobStatus,
      completionNotes: this.form.value.completionNotes
    };

    this.jobCardService.update(this.jobCardId, payload).subscribe({
      next: (updated) => {
        this.saving = false;
        this.jobCard = updated;
        this.successMessage = `Job card '${updated.jobCardNumber}' updated successfully (Status: ${updated.jobStatus}).`;
        this.form.patchValue({
          jobStatus: updated.jobStatus,
          technicianId: updated.technicianId ?? null,
          promisedDate: updated.promisedDate,
          labourEstimate: updated.labourEstimate,
          completionNotes: updated.completionNotes ?? ''
        });
      },
      error: (err) => {
        this.saving = false;
        this.errorMessage = extractApiError(err);
      }
    });
  }

  confirmDelete(): void {
    this.showDeleteConfirm = false;
    this.jobCardService.delete(this.jobCardId).subscribe({
      next: () => {
        this.router.navigate(['/job-cards']);
      },
      error: (err) => (this.errorMessage = extractApiError(err))
    });
  }

  printPage(): void {
    window.print();
  }
}
