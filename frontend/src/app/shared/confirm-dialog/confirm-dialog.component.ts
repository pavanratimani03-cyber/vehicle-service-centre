import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div *ngIf="visible" class="modal-backdrop-custom no-print" (click)="onCancel()">
      <div class="card shadow-lg border-0" style="max-width: 440px; width: 100%;" (click)="$event.stopPropagation()">
        <div class="card-header bg-white border-bottom d-flex align-items-center gap-2">
          <i class="bi bi-exclamation-triangle-fill text-danger fs-5"></i>
          <h6 class="mb-0 fw-bold">{{ title }}</h6>
        </div>
        <div class="card-body">
          <p class="mb-0 text-secondary">{{ message }}</p>
        </div>
        <div class="card-footer bg-light border-top d-flex justify-content-end gap-2">
          <button type="button" class="btn btn-outline-secondary btn-sm" (click)="onCancel()">
            {{ cancelLabel }}
          </button>
          <button type="button" class="btn btn-danger btn-sm" (click)="onConfirm()">
            {{ confirmLabel }}
          </button>
        </div>
      </div>
    </div>
  `
})
export class ConfirmDialogComponent {
  @Input() visible = false;
  @Input() title = 'Confirm Delete';
  @Input() message = 'Are you sure you want to delete this record? This action cannot be undone.';
  @Input() confirmLabel = 'Delete';
  @Input() cancelLabel = 'Cancel';

  @Output() confirmed = new EventEmitter<void>();
  @Output() cancelled = new EventEmitter<void>();

  onConfirm(): void {
    this.confirmed.emit();
  }

  onCancel(): void {
    this.cancelled.emit();
  }
}
