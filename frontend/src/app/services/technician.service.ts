import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Technician } from '../models/technician.model';

@Injectable({ providedIn: 'root' })
export class TechnicianService {
  private readonly baseUrl = `${environment.apiBaseUrl}/technicians`;

  constructor(private readonly http: HttpClient) {}

  getAll(search?: string): Observable<Technician[]> {
    let params = new HttpParams();
    if (search?.trim()) {
      params = params.set('search', search.trim());
    }
    return this.http.get<Technician[]>(this.baseUrl, { params });
  }

  getById(id: number): Observable<Technician> {
    return this.http.get<Technician>(`${this.baseUrl}/${id}`);
  }

  create(payload: Technician): Observable<Technician> {
    return this.http.post<Technician>(this.baseUrl, payload);
  }

  update(id: number, payload: Technician): Observable<Technician> {
    return this.http.put<Technician>(`${this.baseUrl}/${id}`, payload);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}
