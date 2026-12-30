import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { DashboardSummary, JobCard } from '../models/job-card.model';

@Injectable({ providedIn: 'root' })
export class JobCardService {
  private readonly baseUrl = `${environment.apiBaseUrl}/job-cards`;

  constructor(private readonly http: HttpClient) {}

  getDashboardSummary(): Observable<DashboardSummary> {
    return this.http.get<DashboardSummary>(`${this.baseUrl}/dashboard`);
  }

  getCompletedReport(search?: string): Observable<JobCard[]> {
    let params = new HttpParams();
    if (search?.trim()) {
      params = params.set('search', search.trim());
    }
    return this.http.get<JobCard[]>(`${this.baseUrl}/completed`, { params });
  }

  getAll(search?: string, status?: string): Observable<JobCard[]> {
    let params = new HttpParams();
    if (search?.trim()) {
      params = params.set('search', search.trim());
    }
    if (status?.trim()) {
      params = params.set('status', status.trim());
    }
    return this.http.get<JobCard[]>(this.baseUrl, { params });
  }

  getById(id: number): Observable<JobCard> {
    return this.http.get<JobCard>(`${this.baseUrl}/${id}`);
  }

  create(payload: JobCard): Observable<JobCard> {
    return this.http.post<JobCard>(this.baseUrl, payload);
  }

  update(id: number, payload: JobCard): Observable<JobCard> {
    return this.http.put<JobCard>(`${this.baseUrl}/${id}`, payload);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}
