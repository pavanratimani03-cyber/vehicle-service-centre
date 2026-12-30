import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-status-badge',
  standalone: true,
  imports: [CommonModule],
  template: `
    <span class="badge rounded-pill px-2 py-1" [ngClass]="badgeClass">
      {{ status || 'Unknown' }}
    </span>
  `
})
export class StatusBadgeComponent {
  @Input() status: string | undefined | null = '';

  get badgeClass(): string {
    switch ((this.status || '').toLowerCase()) {
      case 'open':
      case 'scheduled':
        return 'text-bg-primary';
      case 'in progress':
      case 'in service':
      case 'busy':
        return 'text-bg-info';
      case 'on hold':
      case 'on leave':
        return 'text-bg-warning';
      case 'completed':
      case 'available':
      case 'confirmed':
        return 'text-bg-success';
      case 'delivered':
        return 'text-bg-dark';
      case 'cancelled':
      case 'inactive':
        return 'text-bg-secondary';
      default:
        return 'text-bg-light text-dark border';
    }
  }
}
