import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { VehicleService } from '../../services/vehicle.service';
import { CustomerService } from '../../services/customer.service';
import { FUEL_TYPES, Vehicle } from '../../models/vehicle.model';
import { Customer } from '../../models/customer.model';
import { ConfirmDialogComponent } from '../../shared/confirm-dialog/confirm-dialog.component';
import { extractApiError } from '../../services/api-error.util';

@Component({
  selector: 'app-vehicles',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, ConfirmDialogComponent],
  template: `
    <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
      <div>
        <h2 class="page-title mb-1">Vehicles</h2>
        <p class="text-muted small mb-0">Register customer vehicles. Duplicate registration numbers are rejected by the backend.</p>
      </div>
      <div class="d-flex flex-wrap gap-2">
        <select class="form-select form-select-sm" style="width: 200px;" [(ngModel)]="filterCustomerId" (change)="loadVehicles()">
          <option [ngValue]="null">All Customers</option>
          <option *ngFor="let c of customers" [ngValue]="c.customerId">{{ c.fullName }} ({{ c.customerCode }})</option>
        </select>
        <input
          type="text"
          class="form-control form-control-sm"
          style="width: 220px;"
          placeholder="Search reg no, make, model..."
          [(ngModel)]="searchTerm"
          (keyup.enter)="loadVehicles()"
        />
        <button class="btn btn-outline-secondary btn-sm" (click)="loadVehicles()">Search</button>
        <button class="btn btn-primary btn-sm" (click)="resetForm()">
          <i class="bi bi-plus-lg me-1"></i>New Vehicle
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
      <!-- Form -->
      <div class="col-lg-4">
        <div class="app-card p-3">
          <h6 class="fw-bold mb-3">
            <i class="bi" [ngClass]="editingId ? 'bi-pencil-square text-warning' : 'bi-car-front-fill text-primary'"></i>
            <span class="ms-2">{{ editingId ? 'Edit Vehicle' : 'Register Vehicle' }}</span>
          </h6>

          <form [formGroup]="form" (ngSubmit)="onSubmit()" novalidate>
            <div class="mb-3">
              <label class="form-label small fw-semibold required-mark">Registration Number</label>
              <input
                type="text"
                class="form-control form-control-sm text-uppercase"
                formControlName="registrationNumber"
                placeholder="e.g., KA01AB1234"
                [class.is-invalid]="isInvalid('registrationNumber')"
              />
              <div class="invalid-feedback" *ngIf="isInvalid('registrationNumber')">
                Valid registration number required (4-20 alphanumeric chars).
              </div>
            </div>

            <div class="mb-3">
              <label class="form-label small fw-semibold required-mark">Customer</label>
              <select class="form-select form-select-sm" formControlName="customerId" [class.is-invalid]="isInvalid('customerId')">
                <option [ngValue]="null">-- Select Customer --</option>
                <option *ngFor="let c of customers" [ngValue]="c.customerId">{{ c.fullName }} ({{ c.customerCode }})</option>
              </select>
              <div class="invalid-feedback" *ngIf="isInvalid('customerId')">Please select a customer.</div>
            </div>

            <div class="row g-2 mb-3">
              <div class="col-6">
                <label class="form-label small fw-semibold required-mark">Make</label>
                <input type="text" class="form-control form-control-sm" formControlName="make" placeholder="e.g., Hyundai" [class.is-invalid]="isInvalid('make')" />
                <div class="invalid-feedback">Required (2-60 chars).</div>
              </div>
              <div class="col-6">
                <label class="form-label small fw-semibold required-mark">Model</label>
                <input type="text" class="form-control form-control-sm" formControlName="model" placeholder="e.g., Creta" [class.is-invalid]="isInvalid('model')" />
                <div class="invalid-feedback">Required.</div>
              </div>
            </div>

            <div class="row g-2 mb-3">
              <div class="col-6">
                <label class="form-label small fw-semibold required-mark">Year</label>
                <input type="number" class="form-control form-control-sm" formControlName="year" [class.is-invalid]="isInvalid('year')" />
                <div class="invalid-feedback">Year 1950–2100.</div>
              </div>
              <div class="col-6">
                <label class="form-label small fw-semibold required-mark">Fuel Type</label>
                <select class="form-select form-select-sm" formControlName="fuelType" [class.is-invalid]="isInvalid('fuelType')">
                  <option *ngFor="let ft of fuelTypes" [ngValue]="ft">{{ ft }}</option>
                </select>
              </div>
            </div>

            <div class="mb-3">
              <label class="form-label small fw-semibold required-mark">Odometer Reading (km)</label>
              <input type="number" class="form-control form-control-sm" formControlName="odometerReading" min="0" [class.is-invalid]="isInvalid('odometerReading')" />
              <div class="invalid-feedback">Must be 0 or greater.</div>
            </div>

            <div class="d-flex gap-2">
              <button type="submit" class="btn btn-primary btn-sm flex-grow-1" [disabled]="saving">
                {{ saving ? 'Saving...' : (editingId ? 'Update Vehicle' : 'Save Vehicle') }}
              </button>
              <button type="button" class="btn btn-outline-secondary btn-sm" (click)="resetForm()">Clear</button>
            </div>
          </form>
        </div>
      </div>

      <!-- List -->
      <div class="col-lg-8">
        <div class="app-card p-3">
          <div class="d-flex justify-content-between align-items-center mb-3">
            <h6 class="fw-bold mb-0">Registered Vehicles</h6>
            <span class="badge text-bg-light border">{{ vehicles.length }} record(s)</span>
          </div>

          <div *ngIf="loading" class="text-center py-4">
            <div class="spinner-border spinner-border-sm text-primary"></div>
            <span class="ms-2 small text-muted">Loading vehicles...</span>
          </div>

          <div *ngIf="!loading && vehicles.length === 0" class="text-center text-muted py-4">
            No vehicles found.
          </div>

          <div *ngIf="!loading && vehicles.length > 0" class="table-responsive">
            <table class="table table-hover align-middle mb-0">
              <thead>
                <tr>
                  <th>Reg. Number</th>
                  <th>Vehicle</th>
                  <th>Fuel</th>
                  <th>Owner</th>
                  <th class="text-end">Odometer</th>
                  <th class="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let v of vehicles">
                  <td><span class="code-chip">{{ v.registrationNumber }}</span></td>
                  <td>
                    <div class="fw-semibold">{{ v.make }} {{ v.model }}</div>
                    <div class="text-muted small">Model Year: {{ v.year }}</div>
                  </td>
                  <td><span class="badge text-bg-light border">{{ v.fuelType }}</span></td>
                  <td class="small">
                    <div class="fw-semibold">{{ v.customerName }}</div>
                    <div class="text-muted">{{ v.customerCode }}</div>
                  </td>
                  <td class="text-end small">{{ v.odometerReading | number }} km</td>
                  <td class="text-end text-nowrap">
                    <button class="btn btn-outline-primary btn-sm me-1" (click)="editVehicle(v)" title="Edit">
                      <i class="bi bi-pencil"></i>
                    </button>
                    <button class="btn btn-outline-danger btn-sm" (click)="deleteTarget = v" title="Delete">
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
      title="Delete Vehicle"
      [message]="'Delete vehicle ' + (deleteTarget?.registrationNumber || '') + '? Vehicles with service bookings cannot be deleted.'"
      (confirmed)="confirmDelete()"
      (cancelled)="deleteTarget = null"
    ></app-confirm-dialog>
  `
})
export class VehiclesComponent implements OnInit {
  vehicles: Vehicle[] = [];
  customers: Customer[] = [];
  readonly fuelTypes = FUEL_TYPES;

  searchTerm = '';
  filterCustomerId: number | null = null;
  loading = false;
  saving = false;
  submitted = false;
  editingId: number | null = null;
  deleteTarget: Vehicle | null = null;
  successMessage = '';
  errorMessage = '';
  form: FormGroup;

  constructor(
    private readonly fb: FormBuilder,
    private readonly vehicleService: VehicleService,
    private readonly customerService: CustomerService,
    private readonly route: ActivatedRoute
  ) {
    this.form = this.fb.group({
      registrationNumber: ['', [Validators.required, Validators.minLength(4), Validators.maxLength(20), Validators.pattern(/^[A-Za-z0-9\s-]+$/)]],
      customerId: [null, [Validators.required]],
      make: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(60)]],
      model: ['', [Validators.required, Validators.minLength(1), Validators.maxLength(60)]],
      year: [new Date().getFullYear(), [Validators.required, Validators.min(1950), Validators.max(2100)]],
      fuelType: ['Petrol', [Validators.required]],
      odometerReading: [0, [Validators.required, Validators.min(0), Validators.max(2000000)]]
    });
  }

  ngOnInit(): void {
    const cid = this.route.snapshot.queryParamMap.get('customerId');
    if (cid && !Number.isNaN(Number(cid))) {
      this.filterCustomerId = Number(cid);
    }
    this.loadCustomers();
    this.loadVehicles();
  }

  loadCustomers(): void {
    this.customerService.getAll().subscribe({
      next: (list) => (this.customers = list),
      error: (err) => (this.errorMessage = extractApiError(err))
    });
  }

  loadVehicles(): void {
    this.loading = true;
    this.errorMessage = '';
    this.vehicleService.getAll(this.searchTerm, this.filterCustomerId).subscribe({
      next: (list) => {
        this.vehicles = list;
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

  editVehicle(v: Vehicle): void {
    this.editingId = v.vehicleId ?? null;
    this.submitted = false;
    this.successMessage = '';
    this.errorMessage = '';
    this.form.patchValue({
      registrationNumber: v.registrationNumber,
      customerId: v.customerId,
      make: v.make,
      model: v.model,
      year: v.year,
      fuelType: v.fuelType,
      odometerReading: v.odometerReading
    });
  }

  resetForm(): void {
    this.editingId = null;
    this.submitted = false;
    this.form.reset({
      customerId: this.filterCustomerId,
      year: new Date().getFullYear(),
      fuelType: 'Petrol',
      odometerReading: 0
    });
  }

  onSubmit(): void {
    this.submitted = true;
    this.successMessage = '';
    this.errorMessage = '';
    if (this.form.invalid) return;

    this.saving = true;
    const payload: Vehicle = {
      ...this.form.value,
      registrationNumber: String(this.form.value.registrationNumber).trim().toUpperCase(),
      year: Number(this.form.value.year),
      odometerReading: Number(this.form.value.odometerReading)
    };

    const req = this.editingId
      ? this.vehicleService.update(this.editingId, payload)
      : this.vehicleService.create(payload);

    req.subscribe({
      next: (saved) => {
        this.saving = false;
        this.successMessage = `Vehicle '${saved.registrationNumber}' ${this.editingId ? 'updated' : 'registered'} successfully.`;
        this.resetForm();
        this.loadVehicles();
      },
      error: (err) => {
        this.saving = false;
        this.errorMessage = extractApiError(err);
      }
    });
  }

  confirmDelete(): void {
    if (!this.deleteTarget?.vehicleId) return;
    const target = this.deleteTarget;
    this.deleteTarget = null;
    this.errorMessage = '';
    this.successMessage = '';

    this.vehicleService.delete(target.vehicleId!).subscribe({
      next: () => {
        this.successMessage = `Vehicle '${target.registrationNumber}' deleted.`;
        if (this.editingId === target.vehicleId) {
          this.resetForm();
        }
        this.loadVehicles();
      },
      error: (err) => (this.errorMessage = extractApiError(err))
    });
  }
}
