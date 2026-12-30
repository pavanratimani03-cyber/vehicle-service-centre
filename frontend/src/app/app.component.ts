import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NavbarComponent } from './shared/navbar/navbar.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, NavbarComponent],
  template: `
    <app-navbar></app-navbar>
    <main class="container-fluid px-lg-4 py-4">
      <router-outlet></router-outlet>
    </main>
    <footer class="text-center text-muted small py-3 border-top bg-white no-print mt-4">
      Vehicle Service Centre Job Card Management System &middot; Angular + Spring Boot + MySQL
    </footer>
  `
})
export class AppComponent {}
