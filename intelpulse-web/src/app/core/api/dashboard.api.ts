import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { FieldToday, PlannerHome } from '../models/dashboard.model';

@Injectable({ providedIn: 'root' })
export class DashboardApi {
  private readonly http = inject(HttpClient);

  /** Home for State Planner and Leadership Viewer: planning dashboard (screen 35). */
  plannerHome(): Observable<PlannerHome> {
    return this.http.get<PlannerHome>(`${environment.apiBase}/home/planner`);
  }

  /** Home for Extension Officer, mobile variant (screen 2). */
  fieldToday(): Observable<FieldToday> {
    return this.http.get<FieldToday>(`${environment.apiBase}/field/today`);
  }
}
