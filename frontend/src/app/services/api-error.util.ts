import { HttpErrorResponse } from '@angular/common/http';
import { ApiErrorResponse } from '../models/api-error.model';

export function extractApiError(err: unknown): string {
  if (err instanceof HttpErrorResponse) {
    if (err.status === 0) {
      return 'Unable to reach the Spring Boot backend at http://localhost:8080. Make sure the server is running.';
    }
    const body = err.error as Partial<ApiErrorResponse> | null;
    if (body?.fieldErrors && Object.keys(body.fieldErrors).length > 0) {
      const details = Object.entries(body.fieldErrors)
        .map(([field, msg]) => `${field}: ${msg}`)
        .join(' | ');
      return `${body.message || 'Validation failed'} (${details})`;
    }
    if (body?.message) {
      return body.message;
    }
    return `Request failed with HTTP ${err.status} (${err.statusText}).`;
  }
  return 'An unexpected error occurred.';
}
