import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { sectionByKey } from '../../core/nav/sitemap';
import { SessionStore } from '../../core/session/session.store';
import { NAV_ITEMS } from '../../core/nav/nav.config';
import { Icon } from '../../shared/components/icon.component';

/**
 * Section landing page: lists the section's screens from the UX pack inventory,
 * marks which are built, and shows the "no permission" system state (UX pack Step 4).
 */
@Component({
  selector: 'ip-section-overview',
  imports: [RouterLink, Icon],
  templateUrl: './section-overview.component.html',
  styleUrl: './section-overview.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SectionOverview {
  protected readonly session = inject(SessionStore);
  /** From route data. */
  readonly section = input.required<string>();

  protected readonly def = computed(() => sectionByKey(this.section()));
  protected readonly allowed = computed(() => this.session.can(this.section()));
  protected readonly readOnly = computed(() =>
    NAV_ITEMS.find((n) => n.section === this.section())?.readOnlyFor?.includes(this.session.role()) ?? false,
  );
  protected readonly counts = computed(() => {
    const s = this.def()?.screens ?? [];
    return { total: s.length, built: s.filter((x) => x.route).length, p1: s.filter((x) => x.priority === 'P1').length };
  });
}
