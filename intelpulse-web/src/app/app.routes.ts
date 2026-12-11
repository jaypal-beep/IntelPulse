import { inject } from '@angular/core';
import { Router, Routes } from '@angular/router';
import { SessionStore } from './core/session/session.store';
import { Shell } from './layout/shell/shell.component';
import { FieldShell } from './layout/field-shell/field-shell.component';
import { screenPlaceholder } from './features/screen-placeholder/screen-placeholder.route';

/** Section landing page plus /{section}/screen/{no} for screens that are planned but not built yet. */
const section = (key: string, title: string) => ({
  path: key,
  children: [
    {
      path: '',
      pathMatch: 'full' as const,
      title: `${title} · IntelPulse`,
      data: { section: key },
      loadComponent: () => import('./features/section-overview/section-overview.component').then((m) => m.SectionOverview),
    },
    screenPlaceholder(key),
  ],
});

/** Secure zone: Home + 7 sections (UX pack Step 3). URLs follow the pack: /registry/varieties/{seedId}. */
export const routes: Routes = [
  {
    path: '',
    component: Shell,
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'home' },
      {
        path: 'home',
        title: 'Planning dashboard · IntelPulse',
        // /home is the Planner / Leadership home; every other role is sent to its own home (UX pack F0).
        canActivate: [() => { const s = inject(SessionStore); return s.roleDef().home === '/home' || inject(Router).parseUrl(s.roleDef().home); }],
        loadComponent: () => import('./features/home/home.component').then((m) => m.Home),
      },
      section('knowledge', 'Knowledge'),
      { path: 'registry', loadChildren: () => import('./features/registry/registry.routes').then((m) => m.REGISTRY_ROUTES) },
      section('data', 'Data'),
      { path: 'review', loadChildren: () => import('./features/review/review.routes').then((m) => m.REVIEW_ROUTES) },
      section('advisory', 'Advisory'),
      section('insights', 'Insights'),
      section('admin', 'Admin'),
    ],
  },
  {
    path: 'field',
    component: FieldShell,
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'today' },
      { path: 'today', title: 'Today · IntelPulse', loadComponent: () => import('./features/field/today/today.component').then((m) => m.FieldToday) },
    ],
  },
  { path: '**', redirectTo: 'home' },
];
