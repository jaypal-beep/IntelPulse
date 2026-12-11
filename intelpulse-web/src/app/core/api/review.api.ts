import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ReviewItem, ReviewQueue } from '../models/review.model';

@Injectable({ providedIn: 'root' })
export class ReviewApi {
  private readonly http = inject(HttpClient);

  queue(): Observable<ReviewQueue> {
    return this.http.get<ReviewQueue>(`${environment.apiBase}/review/queue`);
  }

  get(id: string): Observable<ReviewItem> {
    return this.http.get<ReviewItem>(`${environment.apiBase}/review/${encodeURIComponent(id)}`);
  }
}
