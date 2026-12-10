import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { VarietyDetail, VarietySummary } from '../models/variety.model';

@Injectable({ providedIn: 'root' })
export class VarietyApi {
  private readonly http = inject(HttpClient);

  list(): Observable<VarietySummary[]> {
    return this.http.get<VarietySummary[]>(`${environment.apiBase}/varieties`);
  }

  get(seedId: string): Observable<VarietyDetail> {
    return this.http.get<VarietyDetail>(`${environment.apiBase}/varieties/${encodeURIComponent(seedId)}`);
  }
}
