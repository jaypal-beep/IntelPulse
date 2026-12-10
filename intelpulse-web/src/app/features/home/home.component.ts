import { ChangeDetectionStrategy, Component, ElementRef, afterRenderEffect, computed, inject, signal, viewChild } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { DashboardApi } from '../../core/api/dashboard.api';
import { RiskLevel } from '../../core/models/common.model';
import { ContextStore } from '../../core/context/context.store';
import { SessionStore } from '../../core/session/session.store';
import { IndiaMap } from '../../shared/components/india-map.component';
import { DistrictRisk } from '../../core/models/dashboard.model';
import { Icon } from '../../shared/components/icon.component';

@Component({
  selector: 'ip-home',
  imports: [RouterLink, Icon, IndiaMap],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
/** Screen 35 · Planning dashboard: home for State Planner and Leadership Viewer (UX pack Step 3). */
export class Home {
  protected readonly session = inject(SessionStore);
  protected readonly ctx = inject(ContextStore);
  private readonly api = inject(DashboardApi);
  private readonly host = inject(ElementRef<HTMLElement>);
  protected readonly data = toSignal(this.api.plannerHome());

  /** When the season cards scroll sideways (narrow screens), bring the current stage into view. */
  private readonly showCurrentStage = afterRenderEffect(() => {
    if (!this.data()) return;
    const scroller = this.host.nativeElement.querySelector('.cal-scroll') as HTMLElement | null;
    const now = scroller?.querySelector('.stage--current') as HTMLElement | null;
    if (scroller && now && scroller.scrollWidth > scroller.clientWidth) {
      scroller.scrollLeft = now.offsetLeft - (scroller.clientWidth - now.offsetWidth) / 2;
    }
  });

  /** The stage the median field is in now. */
  protected readonly current = computed(() => this.data()?.calendar.find((c) => c.state === 'current'));

  /** Icon for each crop stage on the season track. */
  protected stageIcon(name: string): string {
    const n = name.toLowerCase();
    if (n.startsWith('sow')) return 'sprout';
    if (n.startsWith('veg')) return 'leaf';
    if (n.startsWith('flower')) return 'flower-2';
    if (n.startsWith('pod')) return 'bean';
    if (n.startsWith('harvest')) return 'wheat';
    return 'circle-dot';
  }

  protected readonly riskCounts = computed(() => {
    const counts: Record<RiskLevel, number> = { low: 0, medium: 0, high: 0 };
    for (const b of this.data()?.blocks ?? []) counts[b.risk]++;
    return counts;
  });

  /** Blocks ordered high → low risk, then by name. */
  protected readonly blocksByRisk = computed(() => {
    const rank: Record<RiskLevel, number> = { high: 0, medium: 1, low: 2 };
    return [...(this.data()?.blocks ?? [])].sort((a, b) => rank[a.risk] - rank[b.risk] || a.name.localeCompare(b.name));
  });

  /** Needs your attention shows the nine most urgent tasks in a 3x3 grid (the list is already in priority order). */
  protected readonly topTasks = computed(() => (this.data()?.tasks ?? []).slice(0, 9));

  /** District side panel: opened from the state map. */
  private readonly openName = signal<string | null>(null);
  protected readonly district = computed(() => this.data()?.districtRisk.find((d) => d.district === this.openName()) ?? null);
  private readonly dpClose = viewChild<ElementRef<HTMLButtonElement>>('dpClose');
  private readonly focusPanel = afterRenderEffect(() => { if (this.district()) this.dpClose()?.nativeElement.focus(); });
  protected openDistrict(name: string): void { this.openName.set(name); }
  protected closeDistrict(): void { this.openName.set(null); }
  protected workIn(d: DistrictRisk): void { this.ctx.setArea(d.state, d.district, null); this.closeDistrict(); }
  protected seedIdOf(name: string): string | null { return this.data()?.varieties.find((v) => v.name === name)?.seedId ?? null; }

  protected readonly riskLabel: Record<RiskLevel, string> = { low: 'Low', medium: 'Medium', high: 'High' };

  /** Yield scale for the claim-vs-field chart (q/ha). */
  protected readonly segs = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
  /** "92% of target" -> "of target" (the percentage is shown in bold separately). */
  protected meterRest(label: string): string {
    return label.replace(/^\s*\d+%\s*/, '');
  }
  protected readonly yMax = 30;
  protected readonly yTicks = [0, 10, 20, 30];
  protected pct(v: number): number {
    return (v / this.yMax) * 100;
  }
  protected gap(claim: number, field: number): number {
    return Math.round(((claim - field) / claim) * 100);
  }
}
