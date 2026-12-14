import { ChangeDetectionStrategy, Component, computed, effect, inject, input, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { Title } from '@angular/platform-browser';
import { catchError, map, of, startWith, switchMap } from 'rxjs';
import { Icon } from '../../../shared/components/icon.component';
import { SourceBadge } from '../../../shared/components/source-badge.component';
import { VarietyCard } from '../variety-card/variety-card.component';
import { ToastService } from '../../../core/toast/toast.service';
import { VarietyApi } from '../../../core/api/variety.api';
import { PublicVariety, PublicVarietyDetail } from '../../../core/models/variety.model';
import { PUBLIC_SCREENS } from '../public-screens';

type Load = { state: 'loading' } | { state: 'ok'; v: PublicVarietyDetail } | { state: 'missing' };

const SEED: Record<PublicVariety['seed'], { label: string; icon: string; tone: string; text: string }> = {
  available: { label: 'Available', icon: 'circle-check', tone: 'ok', text: 'Certified seed is listed with state seed agencies for the coming season.' },
  limited: { label: 'Limited', icon: 'triangle-alert', tone: 'short', text: 'Seed is listed but stocks are below the expected need. Book early with your seed agency.' },
  unlisted: { label: 'Not listed', icon: 'circle-help', tone: 'none', text: 'No seed stock is listed for this variety this season.' },
};

/**
 * Public variety profile (detail behind screen 65). Same cards, chart and styles as the officer Variety profile (10):
 * the officer stylesheet is loaded alongside this one, so both pages stay identical. Public-class fields only:
 * no seed quantities, evidence queue, review notes or sign-in actions (UX pack: only Published items are public).
 */
@Component({
  selector: 'ip-public-variety-detail',
  imports: [RouterLink, Icon, SourceBadge, VarietyCard],
  templateUrl: './variety-detail.component.html',
  styleUrls: ['../../registry/variety-profile/variety-profile.component.scss', './variety-detail.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PublicVarietyDetailPage {
  private readonly api = inject(VarietyApi);
  private readonly toasts = inject(ToastService);
  /** Bound from the :seedId route param. */
  readonly seedId = input.required<string>();

  protected readonly load = toSignal(
    toObservable(this.seedId).pipe(
      switchMap((id) =>
        this.api.publicDetail(id).pipe(
          map((v): Load => ({ state: 'ok', v })),
          catchError(() => of<Load>({ state: 'missing' })),
          startWith<Load>({ state: 'loading' }),
        ),
      ),
    ),
    { initialValue: { state: 'loading' } as Load },
  );
  private readonly v = computed(() => { const l = this.load(); return l.state === 'ok' ? l.v : null; });

  constructor() {
    // Tab title carries the variety name, so shared links and bookmarks read well
    const title = inject(Title);
    effect(() => { const v = this.v(); if (v) title.setTitle(`${v.name} · Variety profile · IntelPulse`); });
  }

  /** Other published varieties of the same crop, for the "More varieties" strip. */
  private readonly catalogue = toSignal(this.api.catalogue().pipe(catchError(() => of([] as PublicVariety[]))));
  protected readonly similar = computed(() => {
    const v = this.v();
    if (!v) return [];
    return (this.catalogue() ?? [])
      .filter((x) => x.crop === v.crop && x.seedId !== v.seedId)
      .sort((a, b) => Math.abs(a.maturityDays - v.maturityDays) - Math.abs(b.maturityDays - v.maturityDays))
      .slice(0, 4);
  });

  protected readonly cropLabel: Record<string, string> = { 'pigeon-pea': 'Pigeon pea', 'black-gram': 'Black gram' };
  protected readonly seedMeta = SEED;
  protected readonly popIcons: Partial<Record<string, string>> = { 'Seed and sowing': 'bean', 'Weed and nutrients': 'sprout', Branching: 'leaf', Vegetative: 'leaf', 'Flowering and podding': 'flower-2', Harvest: 'wheat' };
  protected readonly lifeIcons: Partial<Record<string, string>> = { Breeding: 'flask-conical', Certification: 'badge-check', Production: 'sprout', Distribution: 'package', Adoption: 'land-plot' };
  /** Same "gap over threshold" as the officer profile: 20% below the breeder claim. */
  protected readonly gapLimit = 20;

  protected readonly lifeNow = computed(() => {
    const st = this.v()?.lifecycle ?? [];
    let index = st.findIndex((s) => s.state === 'current');
    if (index < 0) index = Math.max(0, st.filter((s) => s.state === 'done').length - 1);
    const pct = st.length > 1 ? index / (st.length - 1) : 0;
    return { index, pct, now: st[index], next: st[index + 1] };
  });

  // Yield chart: the axis scales to the variety (black gram sits near 10 q/ha, pigeon pea near 20)
  /** Three round steps above zero (e.g. 0 / 4 / 8 / 12 or 0 / 10 / 20 / 30). */
  private readonly yStep = computed(() => {
    const v = this.v();
    if (!v) return 10;
    const top = Math.max(v.claimRange[1], ...v.districtYields.map((d) => d.yield)) * 1.05;
    return [2, 4, 5, 6, 8, 10, 12, 15].find((st) => st * 3 >= top) ?? 20;
  });
  protected readonly yMax = computed(() => this.yStep() * 3);
  protected readonly yTicks = computed(() => [0, 1, 2, 3].map((i) => i * this.yStep()));
  protected pct(n: number): number { return (n / this.yMax()) * 100; }
  private gap(claim: number, y: number): number { return Math.round(((claim - y) / claim) * 100); }

  protected readonly yieldStats = computed(() => {
    const v = this.v();
    const ds = v?.districtYields ?? [];
    const mid = v ? (v.claimRange[0] + v.claimRange[1]) / 2 : 1;
    const mean = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);
    const avg = mean(ds.map((d) => d.yield));
    const cce = mean(ds.map((d) => d.cceDistrict));
    const rows = ds.map((d) => ({ ...d, share: Math.round((d.yield / mid) * 100), gap: this.gap(mid, d.yield) })).sort((a, b) => b.yield - a.yield);
    const gaps = rows.map((r) => r.gap);
    return {
      avg: avg.toFixed(1),
      min: ds.length ? Math.min(...ds.map((d) => d.yield)) : 0,
      max: ds.length ? Math.max(...ds.map((d) => d.yield)) : 0,
      share: Math.round((avg / mid) * 100),
      cce: cce.toFixed(1),
      lift: cce ? Math.round(((avg - cce) / cce) * 100) : 0,
      gapText: gaps.length ? (Math.min(...gaps) === Math.max(...gaps) ? `${gaps[0]}%` : `${Math.min(...gaps)}–${Math.max(...gaps)}%`) : '',
      rows,
    };
  });

  protected readonly copied = signal(false);
  protected share(): void {
    const done = () => { this.copied.set(true); this.toasts.success('Link copied', 'Anyone can open this public variety profile.'); setTimeout(() => this.copied.set(false), 2000); };
    navigator.clipboard?.writeText(location.origin + location.pathname).then(done, done) ?? done();
  }
  /** PoP practice lines, each starting with a capital letter. */
  protected steps(text: string): string[] {
    return text.split(' · ').map((x) => x.trim()).filter(Boolean).map((x) => x[0].toUpperCase() + x.slice(1));
  }
  protected soon(no: number): void { const s = PUBLIC_SCREENS[no]; this.toasts.soon(s?.name, s?.when); }
  protected toPop(): void {
    document.getElementById('vd-pop')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}
