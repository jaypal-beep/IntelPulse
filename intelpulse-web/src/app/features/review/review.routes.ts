import { Routes } from '@angular/router';
import { screenPlaceholder } from '../screen-placeholder/screen-placeholder.route';

export const REVIEW_ROUTES: Routes = [
  {
    path: '',
    pathMatch: 'full',
    title: 'Review · IntelPulse',
    data: { section: 'review' },
    loadComponent: () => import('../section-overview/section-overview.component').then((m) => m.SectionOverview),
  },
  { path: 'queue', title: 'Review queue · IntelPulse', loadComponent: () => import('./review-queue/review-queue.component').then((m) => m.ReviewQueuePage) },
  screenPlaceholder('review'),
  { path: 'items/:id', title: 'Review detail · IntelPulse', loadComponent: () => import('./review-detail/review-detail.component').then((m) => m.ReviewDetail) },
];
