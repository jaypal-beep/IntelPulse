import { HttpInterceptorFn } from '@angular/common/http';
import { delay } from 'rxjs';
import { environment } from '../environments/environment';

/**
 * Prototype-only: maps `/api/<path>` to the static fixture `/mocks/<path>.json`
 * (served from public/mocks) with simulated latency. Swap off via environment.useMocks.
 * Example: GET /api/varieties/IP-PP-0142 → /mocks/varieties/IP-PP-0142.json
 */
export const mockApiInterceptor: HttpInterceptorFn = (req, next) => {
  if (!req.url.startsWith(environment.apiBase + '/') || req.method !== 'GET') {
    return next(req);
  }
  const path = req.url.slice(environment.apiBase.length + 1).split('?')[0];
  return next(req.clone({ url: `/mocks/${path}.json` })).pipe(delay(environment.mockLatencyMs));
};
