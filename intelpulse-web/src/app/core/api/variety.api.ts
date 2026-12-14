import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { PublicVariety, PublicVarietyDetail, VarietyDetail, VarietySummary } from '../models/variety.model';

@Injectable({ providedIn: 'root' })
export class VarietyApi {
  private readonly http = inject(HttpClient);

  list(): Observable<VarietySummary[]> {
    return this.http.get<VarietySummary[]>(`${environment.apiBase}/varieties`);
  }

  /** Public catalogue: published varieties only (screen 65). */
  catalogue(): Observable<PublicVariety[]> {
    return this.http.get<PublicVariety[]>(`${environment.apiBase}/catalogue`);
  }

  /** Public variety profile (published only). */
  publicDetail(seedId: string): Observable<PublicVarietyDetail> {
    return this.http.get<PublicVarietyDetail>(`${environment.apiBase}/catalogue/${encodeURIComponent(seedId)}`);
  }

  get(seedId: string): Observable<VarietyDetail> {
    return this.http.get<VarietyDetail>(`${environment.apiBase}/varieties/${encodeURIComponent(seedId)}`);
  }
}
