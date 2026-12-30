import { Routes } from '@angular/router';
import { DashboardComponent } from './pages/dashboard/dashboard.component';
import { CustomersComponent } from './pages/customers/customers.component';
import { VehiclesComponent } from './pages/vehicles/vehicles.component';
import { BookingsComponent } from './pages/bookings/bookings.component';
import { TechniciansComponent } from './pages/technicians/technicians.component';
import { JobCardsComponent } from './pages/job-cards/job-cards.component';
import { JobCardDetailComponent } from './pages/job-cards/job-card-detail.component';
import { CompletedJobsReportComponent } from './pages/reports/completed-jobs-report.component';

export const routes: Routes = [
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  { path: 'dashboard', component: DashboardComponent },
  { path: 'customers', component: CustomersComponent },
  { path: 'vehicles', component: VehiclesComponent },
  { path: 'bookings', component: BookingsComponent },
  { path: 'technicians', component: TechniciansComponent },
  { path: 'job-cards', component: JobCardsComponent },
  { path: 'job-cards/:id', component: JobCardDetailComponent },
  { path: 'reports/completed', component: CompletedJobsReportComponent },
  { path: '**', redirectTo: 'dashboard' }
];
