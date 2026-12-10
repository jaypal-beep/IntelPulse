import { Route } from '@angular/router';

/** /{section}/screen/{no}: page for a screen from the UX pack inventory that is planned but not built yet. */
export const screenPlaceholder = (section: string): Route => ({
  path: 'screen/:no',
  title: 'Planned screen · IntelPulse',
  data: { section },
  loadComponent: () => import('./screen-placeholder.component').then((m) => m.ScreenPlaceholder),
});
