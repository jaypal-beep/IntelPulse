import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { ToastService } from '../../../core/toast/toast.service';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { catchError, map, of, startWith, switchMap } from 'rxjs';
import { VarietyApi } from '../../../core/api/variety.api';
import { VarietyDetail } from '../../../core/models/variety.model';
import { SourceBadge } from '../../../shared/components/source-badge.component';
import { StatusChip } from '../../../shared/components/status-chip.component';
import { Icon } from '../../../shared/components/icon.component';

type Load = { state: 'loading' } | { state: 'ok'; v: VarietyDetail } | { state: 'missing' };

@Component({
  selector: 'ip-variety-profile',
  imports: [RouterLink, SourceBadge, StatusChip, Icon],
  templateUrl: './variety-profile.component.html',
  styleUrl: './variety-profile.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VarietyProfile {
  private readonly api = inject(VarietyApi);
  /** Bound from the :seedId route param. */
  readonly seedId = input.required<string>();

  protected readonly load = toSignal(
    toObservable(this.seedId).pipe(
      switchMap((id) =>
        this.api.get(id).pipe(
          map((v): Load => ({ state: 'ok', v })),
          catchError(() => of<Load>({ state: 'missing' })),
          startWith<Load>({ state: 'loading' }),
        ),
      ),
    ),
    { initialValue: { state: 'loading' } as Load },
  );

  /** UX Step 3 sections (overview, traits, areas, PoPs, evidence, performance, versions) plus PRD lifecycle and seed. */
  protected readonly tabs = ['Overview', 'Traits', 'Suitability', 'Package of practices', 'Performance', 'Evidence', 'Lifecycle', 'Seed availability', 'Versions'];
  /** Same "gap over threshold" as the Varieties list and flow F7: 20% below the breeder claim. */
  protected readonly gapLimit = 20;
  protected readonly classes = {
    public: { label: 'Public', icon: 'globe', hint: 'Data class: public. Can be shared outside the platform.' },
    internal: { label: 'Internal', icon: 'shield-check', hint: 'Data class: internal. Signed-in users only.' },
    restricted: { label: 'Restricted', icon: 'lock-keyhole', hint: 'Data class: restricted. Named roles only.' },
  } as const;

  protected readonly statusText: Partial<Record<string, string>> = { published: 'Published', 'changes-requested': 'Changes requested', superseded: 'Superseded', 'in-review': 'In review', draft: 'Draft' };
  protected readonly popIcons: Partial<Record<string, string>> = { 'Seed and sowing': 'bean', 'Weed and nutrients': 'sprout', Branching: 'leaf', 'Flowering and podding': 'flower-2', Harvest: 'wheat' };
  /** Index of the PoP stage the crop is in now (earlier stages count as done). */
  protected readonly popNow = computed(() => {
    const l = this.load();
    return l.state === 'ok' ? l.v.pop.findIndex((s) => s.current) : -1;
  });
  /** One icon per proposal §4.3 stage. */
  protected readonly lifeIcons: Partial<Record<string, string>> = { Breeding: 'flask-conical', Certification: 'badge-check', Production: 'sprout', Distribution: 'package', Adoption: 'land-plot' };
  /** Where the variety is now: index, the line fill up to the current node, and the now / next stages. */
  protected readonly lifeNow = computed(() => {
    const l = this.load();
    const st = l.state === 'ok' ? l.v.lifecycle : [];
    let index = st.findIndex((s) => s.state === 'current');
    if (index < 0) index = Math.max(0, st.filter((s) => s.state === 'done').length - 1);
    const pct = st.length > 1 ? index / (st.length - 1) : 0;
    return { index, pct, now: st[index], next: st[index + 1] };
  });

  /** Stable profile link for emails and meetings (flow F9). */
  protected readonly copied = signal(false);
  private readonly toasts = inject(ToastService);
  protected share(): void {
    const done = () => { this.copied.set(true); this.toasts.success('Link copied', 'Anyone with access to IntelPulse can open this variety.'); setTimeout(() => this.copied.set(false), 2000); };
    navigator.clipboard?.writeText(location.origin + location.pathname).then(done, done) ?? done();
  }
  protected readonly tab = signal('Overview');

  protected readonly yMax = 30;
  protected readonly yTicks = [0, 10, 20, 30];
  protected pct(v: number): number {
    return (v / this.yMax) * 100;
  }
  protected gap(claim: number, y: number): number {
    return Math.round(((claim - y) / claim) * 100);
  }
  protected readonly claimMid = computed(() => {
    const l = this.load();
    return l.state === 'ok' ? (l.v.claimRange[0] + l.v.claimRange[1]) / 2 : 0;
  });
  /** Figures for the yield section: averages, share of claim and the rows sorted high to low. */
  protected readonly yieldStats = computed(() => {
    const l = this.load();
    const ds = l.state === 'ok' ? l.v.districtYields : [];
    const mid = this.claimMid() || 1;
    const mean = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);
    const avg = mean(ds.map((d) => d.yield));
    const cce = mean(ds.map((d) => d.cceDistrict));
    const rows = ds
      .map((d) => ({ ...d, share: Math.round((d.yield / mid) * 100), gap: this.gap(mid, d.yield) }))
      .sort((a, b) => b.yield - a.yield);
    return {
      avg: avg.toFixed(1),
      min: ds.length ? Math.min(...ds.map((d) => d.yield)) : 0,
      max: ds.length ? Math.max(...ds.map((d) => d.yield)) : 0,
      share: Math.round((avg / mid) * 100),
      cce: cce.toFixed(1),
      lift: cce ? Math.round(((avg - cce) / cce) * 100) : 0,
      rows,
      low: rows.filter((r) => r.gap >= this.gapLimit).map((r) => r.district),
    };
  });
  protected readonly gapRange = computed(() => {
    const l = this.load();
    if (l.state !== 'ok') return '';
    const gaps = l.v.districtYields.map((d) => this.gap(this.claimMid(), d.yield));
    return `${Math.min(...gaps)}–${Math.max(...gaps)}%`;
  });

}
