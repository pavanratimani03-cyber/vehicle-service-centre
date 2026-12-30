import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { CustomerService } from '../../services/customer.service';
import { Customer } from '../../models/customer.model';
import { ConfirmDialogComponent } from '../../shared/confirm-dialog/confirm-dialog.component';
import { extractApiError } from '../../services/api-error.util';

@Component({
  selector: 'app-customers',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, RouterModule, ConfirmDialogComponent],
  template: `
    <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
      <div>
        <h2 class="page-title mb-1">Customers</h2>
        <p class="text-muted small mb-0">Manage customer master records. Each customer can own multiple vehicles.</p>
      </div>
      <div class="d-flex gap-2">
        <input
          type="text"
          class="form-control form-control-sm"
          style="width: 240px;"
          placeholder="Search name, code, phone, email..."
          [(ngModel)]="searchTerm"
          (keyup.enter)="loadCustomers()"
        />
        <button class="btn btn-outline-secondary btn-sm" (click)="loadCustomers()">Search</button>
        <button class="btn btn-primary btn-sm" (click)="resetForm()">
          <i class="bi bi-plus-lg me-1"></i>New Customer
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
      <!-- Form Panel -->
      <div class="col-lg-4">
        <div class="app-card p-3">
          <h6 class="fw-bold mb-3">
            <i class="bi" [ngClass]="editingId ? 'bi-pencil-square text-warning' : 'bi-person-plus text-primary'"></i>
            <span class="ms-2">{{ editingId ? 'Edit Customer' : 'Add Customer' }}</span>
          </h6>

          <form [formGroup]="form" (ngSubmit)="onSubmit()" novalidate>
            <div class="mb-3">
              <label class="form-label small fw-semibold required-mark">Customer Code</label>
              <input
                type="text"
                class="form-control form-control-sm"
                formControlName="customerCode"
                placeholder="e.g., CUST-1006"
                [class.is-invalid]="isInvalid('customerCode')"
              />
              <div class="invalid-feedback" *ngIf="isInvalid('customerCode')">
                Code is required (3-20 chars, letters, numbers, hyphens).
              </div>
            </div>

            <div class="mb-3">
              <label class="form-label small fw-semibold required-mark">Full Name</label>
              <input
                type="text"
                class="form-control form-control-sm"
                formControlName="fullName"
                placeholder="Customer full name"
                [class.is-invalid]="isInvalid('fullName')"
              />
              <div class="invalid-feedback" *ngIf="isInvalid('fullName')">
                Full name is required (2-120 characters).
              </div>
            </div>

            <div class="mb-3">
              <label class="form-label small fw-semibold required-mark">Phone</label>
              <input
                type="text"
                class="form-control form-control-sm"
                formControlName="phone"
                placeholder="e.g., 9876543210"
                [class.is-invalid]="isInvalid('phone')"
              />
              <div class="invalid-feedback" *ngIf="isInvalid('phone')">
                Enter a valid phone number (7-20 digits/symbols).
              </div>
            </div>

            <div class="mb-3">
              <label class="form-label small fw-semibold required-mark">Email</label>
              <input
                type="email"
                class="form-control form-control-sm"
                formControlName="email"
                placeholder="name@example.com"
                [class.is-invalid]="isInvalid('email')"
              />
              <div class="invalid-feedback" *ngIf="isInvalid('email')">
                Enter a valid email address.
              </div>
            </div>

            <div class="mb-3">
              <label class="form-label small fw-semibold required-mark">Address</label>
              <textarea
                rows="3"
                class="form-control form-control-sm"
                formControlName="address"
                placeholder="Street, city"
                [class.is-invalid]="isInvalid('address')"
              ></textarea>
              <div class="invalid-feedback" *ngIf="isInvalid('address')">
                Address is required (5-255 characters).
              </div>
            </div>

            <div class="d-flex gap-2">
              <button type="submit" class="btn btn-primary btn-sm flex-grow-1" [disabled]="saving">
                {{ saving ? 'Saving...' : (editingId ? 'Update Customer' : 'Save Customer') }}
              </button>
              <button type="button" class="btn btn-outline-secondary btn-sm" (click)="resetForm()">Clear</button>
            </div>
          </form>
        </div>
      </div>

      <!-- Table Panel -->
      <div class="col-lg-8">
        <div class="app-card p-3">
          <div class="d-flex justify-content-between align-items-center mb-3">
            <h6 class="fw-bold mb-0">Customer Directory</h6>
            <span class="badge text-bg-light border">{{ customers.length }} record(s)</span>
          </div>

          <div *ngIf="loading" class="text-center py-4">
            <div class="spinner-border spinner-border-sm text-primary"></div>
            <span class="ms-2 small text-muted">Loading customers...</span>
          </div>

          <div *ngIf="!loading && customers.length === 0" class="text-center text-muted py-4">
            No customers found.
          </div>

          <div *ngIf="!loading && customers.length > 0" class="table-responsive">
            <table class="table table-hover align-middle mb-0">
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Customer</th>
                  <th>Contact</th>
                  <th class="text-center">Vehicles</th>
                  <th class="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let c of customers">
                  <td><span class="code-chip">{{ c.customerCode }}</span></td>
                  <td>
                    <div class="fw-semibold">{{ c.fullName }}</div>
                    <div class="text-muted small">{{ c.address }}</div>
                  </td>
                  <td class="small">
                    <div><i class="bi bi-telephone me-1 text-muted"></i>{{ c.phone }}</div>
                    <div><i class="bi bi-envelope me-1 text-muted"></i>{{ c.email }}</div>
                  </td>
                  <td class="text-center">
                    <a
                      [routerLink]="['/vehicles']"
                      [queryParams]="{ customerId: c.customerId }"
                      class="badge rounded-pill text-bg-light border text-decoration-none text-dark"
                    >
                      {{ c.vehicleCount ?? 0 }}
                    </a>
                  </td>
                  <td class="text-end text-nowrap">
                    <button class="btn btn-outline-primary btn-sm me-1" (click)="editCustomer(c)" title="Edit">
                      <i class="bi bi-pencil"></i>
                    </button>
                    <button class="btn btn-outline-danger btn-sm" (click)="askDelete(c)" title="Delete">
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
      title="Delete Customer"
      [message]="'Delete customer ' + (deleteTarget?.fullName || '') + ' (' + (deleteTarget?.customerCode || '') + ')? Customers with registered vehicles cannot be deleted.'"
      (confirmed)="confirmDelete()"
      (cancelled)="deleteTarget = null"
    ></app-confirm-dialog>
  `
})
export class CustomersComponent implements OnInit {
  customers: Customer[] = [];
  searchTerm = '';
  loading = false;
  saving = false;
  submitted = false;
  editingId: number | null = null;
  deleteTarget: Customer | null = null;
  successMessage = '';
  errorMessage = '';
  form: FormGroup;

  constructor(private readonly fb: FormBuilder, private readonly customerService: CustomerService) {
    this.form = this.fb.group({
      customerCode: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(20), Validators.pattern(/^[A-Za-z0-9-]+$/)]],
      fullName: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(120)]],
      phone: ['', [Validators.required, Validators.pattern(/^[0-9+\-\s]{7,20}$/)]],
      email: ['', [Validators.required, Validators.email, Validators.maxLength(150)]],
      address: ['', [Validators.required, Validators.minLength(5), Validators.maxLength(255)]]
    });
  }

  ngOnInit(): void {
    this.loadCustomers();
  }

  loadCustomers(): void {
    this.loading = true;
    this.errorMessage = '';
    this.customerService.getAll(this.searchTerm).subscribe({
      next: (list) => {
        this.customers = list;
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

  editCustomer(c: Customer): void {
    this.editingId = c.customerId ?? null;
    this.submitted = false;
    this.successMessage = '';
    this.errorMessage = '';
    this.form.patchValue({
      customerCode: c.customerCode,
      fullName: c.fullName,
      phone: c.phone,
      email: c.email,
      address: c.address
    });
  }

  resetForm(): void {
    this.editingId = null;
    this.submitted = false;
    this.form.reset();
  }

  onSubmit(): void {
    this.submitted = true;
    this.successMessage = '';
    this.errorMessage = '';
    if (this.form.invalid) {
      return;
    }
    this.saving = true;
    const payload: Customer = this.form.value;

    const req = this.editingId
      ? this.customerService.update(this.editingId, payload)
      : this.customerService.create(payload);

    req.subscribe({
      next: (saved) => {
        this.saving = false;
        this.successMessage = `Customer '${saved.fullName}' ${this.editingId ? 'updated' : 'created'} successfully.`;
        this.resetForm();
        this.loadCustomers();
      },
      error: (err) => {
        this.saving = false;
        this.errorMessage = extractApiError(err);
      }
    });
  }

  askDelete(c: Customer): void {
    this.deleteTarget = c;
  }

  confirmDelete(): void {
    if (!this.deleteTarget?.customerId) return;
    const target = this.deleteTarget;
    this.deleteTarget = null;
    this.errorMessage = '';
    this.successMessage = '';

    this.customerService.delete(target.customerId!).subscribe({
      next: () => {
        this.successMessage = `Customer '${target.fullName}' deleted.`;
        if (this.editingId === target.customerId) {
          this.resetForm();
        }
        this.loadCustomers();
      },
      error: (err) => {
        this.errorMessage = extractApiError(err);
      }
    });
  }
}
