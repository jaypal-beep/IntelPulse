import { inject } from '@angular/core';
import { Route, Router } from '@angular/router';
import { ToastService } from '../../core/toast/toast.service';
import { SectionKey, sectionByKey } from '../../core/nav/sitemap';

/** /{section}/screen/{no}: page for a screen from the UX pack inventory that is planned but not built yet. */
export const screenPlaceholder = (section: string): Route => ({
  path: 'screen/:no',
  title: 'Planned screen · IntelPulse',
  data: { section },
  // Not designed yet: stay on the current page and say so. Opened from a typed URL (no page yet), land on the section page.
  canActivate: [(route) => {
    const no = Number(route.paramMap.get('no'));
    const s = sectionByKey(section as SectionKey)?.screens.find((x) => x.no === no);
    inject(ToastService).soon(s?.name, s?.priority);
    const router = inject(Router);
    return router.navigated ? false : router.parseUrl('/' + section);
  }],
  loadComponent: () => import('./screen-placeholder.component').then((m) => m.ScreenPlaceholder),
});
