import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <nav class="navbar navbar-expand-lg navbar-dark bg-dark shadow-sm no-print">
      <div class="container-fluid px-lg-4">
        <a class="navbar-brand fw-bold d-flex align-items-center gap-2" routerLink="/dashboard">
          <i class="bi bi-wrench-adjustable-circle-fill text-info fs-4"></i>
          <span>AutoCare JobCards</span>
        </a>
        <button
          class="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#mainNav"
          aria-controls="mainNav"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span class="navbar-toggler-icon"></span>
        </button>

        <div class="collapse navbar-collapse" id="mainNav">
          <ul class="navbar-nav me-auto mb-2 mb-lg-0 gap-lg-1">
            <li class="nav-item">
              <a class="nav-link" routerLink="/dashboard" routerLinkActive="active fw-semibold">
                <i class="bi bi-speedometer2 me-1"></i>Dashboard
              </a>
            </li>
            <li class="nav-item">
              <a class="nav-link" routerLink="/customers" routerLinkActive="active fw-semibold">
                <i class="bi bi-people me-1"></i>Customers
              </a>
            </li>
            <li class="nav-item">
              <a class="nav-link" routerLink="/vehicles" routerLinkActive="active fw-semibold">
                <i class="bi bi-car-front me-1"></i>Vehicles
              </a>
            </li>
            <li class="nav-item">
              <a class="nav-link" routerLink="/bookings" routerLinkActive="active fw-semibold">
                <i class="bi bi-calendar-check me-1"></i>Bookings
              </a>
            </li>
            <li class="nav-item">
              <a class="nav-link" routerLink="/technicians" routerLinkActive="active fw-semibold">
                <i class="bi bi-person-badge me-1"></i>Technicians
              </a>
            </li>
            <li class="nav-item">
              <a class="nav-link" routerLink="/job-cards" routerLinkActive="active fw-semibold">
                <i class="bi bi-clipboard2-check me-1"></i>Job Cards
              </a>
            </li>
            <li class="nav-item">
              <a class="nav-link" routerLink="/reports/completed" routerLinkActive="active fw-semibold">
                <i class="bi bi-file-earmark-check me-1"></i>Completed Report
              </a>
            </li>
          </ul>
          <span class="navbar-text small text-secondary d-none d-xl-inline">
            Vehicle Service Centre Management
          </span>
        </div>
      </div>
    </nav>
  `
})
export class NavbarComponent {}
