import { Routes } from '@angular/router';
import { screenPlaceholder } from '../screen-placeholder/screen-placeholder.route';

export const REGISTRY_ROUTES: Routes = [
  {
    path: '',
    pathMatch: 'full',
    title: 'Registry · IntelPulse',
    data: { section: 'registry' },
    loadComponent: () => import('../section-overview/section-overview.component').then((m) => m.SectionOverview),
  },
  { path: 'varieties', title: 'Varieties · IntelPulse', loadComponent: () => import('./variety-list/variety-list.component').then((m) => m.VarietyList) },
  screenPlaceholder('registry'),
  { path: 'varieties/:seedId', title: 'Variety · IntelPulse', loadComponent: () => import('./variety-profile/variety-profile.component').then((m) => m.VarietyProfile) },
];
