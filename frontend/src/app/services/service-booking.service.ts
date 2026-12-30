import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { ServiceBooking } from '../models/service-booking.model';

@Injectable({ providedIn: 'root' })
export class ServiceBookingService {
  private readonly baseUrl = `${environment.apiBaseUrl}/service-bookings`;

  constructor(private readonly http: HttpClient) {}

  getAll(search?: string, status?: string): Observable<ServiceBooking[]> {
    let params = new HttpParams();
    if (search?.trim()) {
      params = params.set('search', search.trim());
    }
    if (status?.trim()) {
      params = params.set('status', status.trim());
    }
    return this.http.get<ServiceBooking[]>(this.baseUrl, { params });
  }

  getById(id: number): Observable<ServiceBooking> {
    return this.http.get<ServiceBooking>(`${this.baseUrl}/${id}`);
  }

  create(payload: ServiceBooking): Observable<ServiceBooking> {
    return this.http.post<ServiceBooking>(this.baseUrl, payload);
  }

  update(id: number, payload: ServiceBooking): Observable<ServiceBooking> {
    return this.http.put<ServiceBooking>(`${this.baseUrl}/${id}`, payload);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}
