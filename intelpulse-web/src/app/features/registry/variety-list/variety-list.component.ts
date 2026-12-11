import { ChangeDetectionStrategy, Component, ElementRef, WritableSignal, afterRenderEffect, computed, effect, inject, signal, untracked, viewChild } from '@angular/core';
import { ToastService } from '../../../core/toast/toast.service';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { catchError, map, of, startWith, switchMap } from 'rxjs';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ContextStore } from '../../../core/context/context.store';
import { SessionStore } from '../../../core/session/session.store';
import { VarietyApi } from '../../../core/api/variety.api';
import { MaturityGroup, VarietySummary } from '../../../core/models/variety.model';
import { StatusChip } from '../../../shared/components/status-chip.component';
import { Icon } from '../../../shared/components/icon.component';
import { Select, SelectOption } from '../../../shared/components/select.component';
import { ContextPickers } from '../../../layout/shell/context-pickers.component';

type SortKey = 'suitability' | 'yieldField' | 'maturityDays' | 'name';
type Duration = MaturityGroup | 'all';

const list = (v: string | null) => new Set((v ?? '').split(',').filter(Boolean));

/**
 * Varieties list (UX pack screen 9, flow F9). The list template other sections reuse.
 * Crop comes from the context bar; zone, duration, climate resilience and stress tolerance are the screen's own filters (UX Step 3).
 * Every filter lives in the URL query so a filtered list can be shared or bookmarked (UX Step 3: stable URLs).
 */
/** Mock source dates (prototype). Sathi is two days old on purpose, to show the stale-data notice. */
const SOURCES = [
  { label: 'Field yield', origin: 'AICRP trials + FLDs', updated: '2026-11-30T10:00:00+05:30', refreshHours: 24 * 45 },
  { label: 'Suitability', origin: 'Suitability model', updated: '2026-12-08T09:00:00+05:30', refreshHours: 24 * 14 },
  { label: 'Seed', origin: 'Sathi', updated: '2026-12-08T06:00:00+05:30', refreshHours: 24 },
];

@Component({
  selector: 'ip-variety-list',
  imports: [RouterLink, StatusChip, Icon, Select, ContextPickers],
  templateUrl: './variety-list.component.html',
  styleUrl: './variety-list.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(document:keydown.escape)': 'closePanels()' },
})
export class VarietyList {
  private readonly api = inject(VarietyApi);
  private readonly router = inject(Router);
  protected readonly toasts = inject(ToastService);
  private readonly route = inject(ActivatedRoute);
  protected readonly ctx = inject(ContextStore);
  private readonly session = inject(SessionStore);
  /** Register variety (screen 12) is a Data Contributor task (UX Step 1 matrix); Master Admin sees everything. */
  protected readonly canRegister = computed(() => ['contributor', 'master'].includes(this.session.role()));

  // Loading with an error state and Retry (UX Step 4, system states: "what failed, what still works, and a retry").
  private readonly reloadTick = signal(0);
  private readonly result = toSignal(
    toObservable(this.reloadTick).pipe(
      switchMap(() => this.api.list().pipe(
        map((data) => ({ data })),
        catchError(() => of({ error: true as const })),
        startWith(null),
      )),
    ),
    { initialValue: null },
  );
  private readonly loaded = computed(() => { const r = this.result(); return r && 'data' in r ? r.data : undefined; });
  protected readonly loadError = computed(() => { const r = this.result(); return !!r && 'error' in r; });
  protected retry(): void { this.reloadTick.update((n) => n + 1); }
  /** Varieties of the crop picked in the context bar. */
  protected readonly all = computed(() => this.loaded()?.filter((v) => v.crop === this.ctx.crop()));

  // Filters, seeded from the URL
  private readonly qp = this.route.snapshot.queryParamMap;
  protected readonly query = signal(this.qp.get('q') ?? '');
  protected readonly duration = signal<Duration>((this.qp.get('duration') as Duration) ?? 'all');
  protected readonly zones = signal(list(this.qp.get('zone')));
  protected readonly stresses = signal(list(this.qp.get('stress')));
  protected readonly systems = signal(list(this.qp.get('system')));
  protected readonly climateOnly = signal(this.qp.get('climate') === '1');
  protected readonly publishedOnly = signal(this.qp.get('published') === '1');
  protected readonly sort = signal<SortKey>((this.qp.get('sort') as SortKey) ?? 'suitability');
  /** ?compare=SeedID (from a profile's "Add to compare") pre-ticks that variety. */
  protected readonly selected = signal<Set<string>>(list(this.qp.get('compare')));

  /** Small screens: filters open in a side sheet. */
  protected readonly filtersOpen = signal(false);
  protected readonly compareOpen = signal(false);

  /** Day ranges follow the crop: pigeon pea is a long-season crop, black gram a short one. */
  protected get durationOptions(): { key: Duration; label: string; hint: string }[] {
    const pp = this.ctx.crop() === 'pigeon-pea';
    return [
      { key: 'all', label: 'All', hint: '' },
      { key: 'early', label: 'Early', hint: pp ? 'under 150 days' : 'under 72 days' },
      { key: 'medium', label: 'Medium', hint: pp ? '150–180 days' : '72–78 days' },
      { key: 'late', label: 'Late', hint: pp ? 'over 180 days' : 'over 78 days' },
    ];
  }
  protected readonly sortOptions: SelectOption<SortKey>[] = [
    { value: 'suitability', label: 'Suitability' }, { value: 'yieldField', label: 'Field yield' }, { value: 'maturityDays', label: 'Maturity' }, { value: 'name', label: 'Name' },
  ];
  /** Collapsible filter groups. Duration and stress start open; a group with a filter applied opens on load. */
  private readonly openGroups = signal(new Set<string>(['duration', 'stress']));
  protected readonly groups = computed(() => [
    { key: 'duration', label: 'Duration', count: this.duration() === 'all' ? 0 : 1 },
    { key: 'zone', label: 'Agro-climatic zone', count: this.zones().size },
    { key: 'stress', label: 'Stress tolerance', count: this.stresses().size },
    { key: 'system', label: 'Cropping system', count: this.systems().size },
    { key: 'more', label: 'More options', count: (this.climateOnly() ? 1 : 0) + (this.publishedOnly() ? 1 : 0) },
  ]);
  protected isOpen(key: string): boolean { return this.openGroups().has(key); }
  protected toggleGroup(key: string): void { this.toggle(this.openGroups, key); }

  /** Option lists come from the data, so black gram shows YMV and rice fallow instead of wilt and intercrops. */
  protected readonly zoneOptions = computed(() => this.distinct((v) => v.agroZones));
  protected readonly diseaseOptions = computed(() => this.distinct((v) => v.resistance));
  protected readonly toleranceOptions = computed(() => this.distinct((v) => v.tolerance));
  protected readonly systemOptions = computed(() => this.distinct((v) => v.systems));

  /** Where each number comes from, and when (UX pack moment of truth: show the data date beside every result). */
  /** Data sources with their last update. A source older than its expected refresh shows a notice (UX Step 4, system states). */
  protected readonly sources = SOURCES.map((x) => {
    const ageH = (Date.now() - new Date(x.updated).getTime()) / 36e5;
    const when = new Date(x.updated).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
    return { ...x, value: `${x.origin} · ${when}`, stale: ageH > x.refreshHours, ageText: ageH < 48 ? 'yesterday' : `${Math.floor(ageH / 24)} days ago` };
  });
  protected readonly staleSources = this.sources.filter((x) => x.stale);

  protected readonly rows = computed(() => {
    const q = this.query().trim().toLowerCase();
    const zones = this.zones(), stresses = this.stresses(), sys = this.systems();
    const filtered = (this.all() ?? []).filter((v) =>
      (this.duration() === 'all' || v.maturityGroup === this.duration()) &&
      (zones.size === 0 || v.agroZones.some((z) => zones.has(z))) &&
      [...stresses].every((s) => v.resistance.includes(s) || v.tolerance.includes(s)) &&
      (sys.size === 0 || v.systems.some((s) => sys.has(s))) &&
      (!this.climateOnly() || v.climateResilient) &&
      (!this.publishedOnly() || v.status === 'published') &&
      (!q || v.name.toLowerCase().includes(q) || v.seedId.toLowerCase().includes(q)),
    );
    const key = this.sort();
    return [...filtered].sort((a, b) => {
      if (key === 'name') return a.name.localeCompare(b.name);
      if (key === 'maturityDays') return a.maturityDays - b.maturityDays;
      return (b[key] ?? -1) - (a[key] ?? -1);
    });
  });

  protected readonly chips = computed(() => {
    const out: { label: string; clear: () => void }[] = [];
    if (this.duration() !== 'all') out.push({ label: `${this.durationOptions.find((m) => m.key === this.duration())?.label} duration`, clear: () => this.duration.set('all') });
    for (const z of this.zones()) out.push({ label: z, clear: () => this.toggle(this.zones, z) });
    for (const s of this.stresses()) out.push({ label: `Tolerates ${s}`, clear: () => this.toggle(this.stresses, s) });
    for (const s of this.systems()) out.push({ label: s, clear: () => this.toggle(this.systems, s) });
    if (this.climateOnly()) out.push({ label: 'Climate-resilient', clear: () => this.climateOnly.set(false) });
    if (this.publishedOnly()) out.push({ label: 'Published only', clear: () => this.publishedOnly.set(false) });
    return out;
  });
  protected readonly filterCount = computed(() => this.chips().length + (this.query().trim() ? 1 : 0));

  // Summary cards
  protected readonly best = computed(() => [...(this.all() ?? [])].filter((v) => v.yieldField !== null).sort((a, b) => (b.yieldField ?? 0) - (a.yieldField ?? 0))[0]);
  protected readonly resilient = computed(() => (this.all() ?? []).filter((v) => v.climateResilient).length);
  /** Climate-resilient share as 0–10 meter segments. */
  protected readonly resilientSegs = computed(() => { const n = (this.all() ?? []).length; return n ? Math.round((this.resilient() / n) * 10) : 0; });
  protected readonly seedShort = computed(() => (this.all() ?? []).filter((v) => v.seedShort));
  protected readonly picked = computed(() => (this.all() ?? []).filter((v) => this.selected().has(v.seedId)));
  private readonly maxDays = computed(() => Math.max(1, ...(this.all() ?? []).map((v) => v.maturityDays)));

  // Move focus into a panel when it opens, so keyboard users land in it.
  private readonly cmpClose = viewChild<ElementRef<HTMLButtonElement>>('cmpClose');
  private readonly sheetClose = viewChild<ElementRef<HTMLButtonElement>>('sheetClose');
  private readonly focusCompare = afterRenderEffect(() => { if (this.compareOpen()) this.cmpClose()?.nativeElement.focus(); });
  private readonly focusSheet = afterRenderEffect(() => { if (this.filtersOpen()) this.sheetClose()?.nativeElement.focus(); });
  protected closePanels(): void { this.compareOpen.set(false); this.filtersOpen.set(false); }

  constructor() {
    for (const g of this.groups()) if (g.count) this.openGroups.update((o) => new Set(o).add(g.key));
    // Keep the URL in step with the filters (replaceUrl, so filtering does not flood browser history).
    effect(() => {
      const queryParams = {
        q: this.query().trim() || null,
        duration: this.duration() === 'all' ? null : this.duration(),
        zone: [...this.zones()].join(',') || null,
        stress: [...this.stresses()].join(',') || null,
        system: [...this.systems()].join(',') || null,
        climate: this.climateOnly() ? '1' : null,
        published: this.publishedOnly() ? '1' : null,
        sort: this.sort() === 'suitability' ? null : this.sort(),
        compare: null,
      };
      untracked(() => this.router.navigate([], { relativeTo: this.route, queryParams, queryParamsHandling: 'merge', replaceUrl: true }));
    });
    // A different crop has different varieties: drop the compare picks and any filter values that no longer exist.
    let lastCrop = this.ctx.crop();
    effect(() => {
      const crop = this.ctx.crop();
      if (crop === lastCrop) return;
      lastCrop = crop;
      untracked(() => { this.selected.set(new Set()); this.stresses.set(new Set()); this.systems.set(new Set()); this.compareOpen.set(false); });
    });
  }

  private distinct(pick: (v: VarietySummary) => string[]): string[] {
    return [...new Set((this.all() ?? []).flatMap(pick))].sort();
  }

  protected toggle(sig: WritableSignal<Set<string>>, value: string): void {
    sig.update((s) => {
      const n = new Set(s);
      if (n.has(value)) n.delete(value); else n.add(value);
      return n;
    });
  }
  protected clearSelection(): void {
    this.selected.set(new Set());
    this.compareOpen.set(false);
  }
  protected clearAll(): void {
    this.duration.set('all');
    this.zones.set(new Set());
    this.stresses.set(new Set());
    this.systems.set(new Set());
    this.climateOnly.set(false);
    this.publishedOnly.set(false);
    this.query.set('');
  }

  protected names(vs: VarietySummary[]): string {
    return vs.map((v) => v.name).join(', ');
  }
  /** Figures the compare panel needs: best / earliest values and scale maxima for the bars. */
  protected readonly cmpStats = computed(() => {
    const vs = this.picked();
    const nums = (xs: (number | null)[]) => xs.filter((x): x is number => x !== null);
    const yields = nums(vs.map((v) => v.yieldField));
    const suits = nums(vs.map((v) => v.suitability));
    const days = vs.map((v) => v.maturityDays);
    const seeds = nums(vs.map((v) => v.seedQuintals));
    return {
      bestYield: yields.length ? Math.max(...yields) : null,
      bestSuit: suits.length ? Math.max(...suits) : null,
      earliest: days.length ? Math.min(...days) : null,
      yieldScale: Math.max(1, ...vs.map((v) => v.yieldClaim), ...yields),
      dayScale: Math.max(1, ...days),
      bestSeed: seeds.length ? Math.max(...seeds) : null,
      seedScale: Math.max(1, ...seeds),
      shared: (pick: (v: VarietySummary) => string[]) => vs.length ? pick(vs[0]).filter((x) => vs.every((v) => pick(v).includes(x))) : [],
      /** True when some resistance or tolerance belongs to only part of the selection (so the legend is worth showing). */
      hasUnique: [(v: VarietySummary) => v.resistance, (v: VarietySummary) => v.tolerance].some((pick) => vs.some((v) => pick(v).some((x) => !vs.every((w) => pick(w).includes(x))))),
    };
  });
  /** Pros and cons per variety, worked out from the compared set (proposal Pillar 1: "pros and cons"; UX screen 14). */
  protected readonly prosCons = computed(() => {
    const vs = this.picked();
    const st = this.cmpStats();
    const latest = Math.max(...vs.map((v) => v.maturityDays));
    const union = (pick: (v: VarietySummary) => string[]) => [...new Set(vs.flatMap(pick))];
    const res = union((v) => v.resistance);
    const out = new Map<string, { pros: string[]; cons: string[] }>();
    for (const v of vs) {
      const pros: string[] = [];
      const cons: string[] = [];
      const gap = v.yieldField !== null ? Math.round((1 - v.yieldField / v.yieldClaim) * 100) : null;
      if (v.yieldField !== null && v.yieldField === st.bestYield) pros.push('Highest field yield');
      if (v.suitability !== null && v.suitability === st.bestSuit) pros.push('Best fit for this area');
      if (v.maturityDays === st.earliest && latest > v.maturityDays) pros.push('Earliest to harvest');
      if (gap !== null && gap <= 10) pros.push('Field yield close to its claim');
      if (v.climateResilient) pros.push('Climate-resilient');
      for (const r of v.resistance) if (!vs.every((w) => w.resistance.includes(r))) pros.push(`Resists ${r}`);
      if (v.seedShort) cons.push('Seed short of need for Kharif 2027');
      if (v.yieldField === null) cons.push('No field results yet');
      else if (gap !== null && gap >= 20) cons.push(`Field yield ${gap}% below claim`);
      if (v.suitability === null) cons.push('Not scored for this area');
      if (v.maturityDays === latest && latest > (st.earliest ?? latest)) cons.push('Longest to harvest');
      for (const r of res) if (!v.resistance.includes(r)) cons.push(`No ${r} resistance`);
      if (v.status !== 'published') cons.push('Profile not yet approved');
      out.set(v.seedId, { pros, cons });
    }
    return out;
  });
  protected readonly resistanceOf = (v: VarietySummary) => v.resistance;
  protected readonly toleranceOf = (v: VarietySummary) => v.tolerance;
  /** Remove one variety from the comparison; closes the panel when fewer than two remain. */
  protected dropFromCompare(id: string): void {
    this.toggle(this.selected, id);
    if (this.selected().size < 2) this.compareOpen.set(false);
  }
  protected bestOf(vs: VarietySummary[], key: 'yieldField' | 'suitability'): number | null {
    const xs = vs.map((v) => v[key]).filter((x): x is number => x !== null);
    return xs.length ? Math.max(...xs) : null;
  }

  /** Table shows two stress tags (diseases first) and a "+N" tag for the rest, so every row stays one line high. */
  protected stressTags(v: VarietySummary): { shown: { label: string; disease: boolean }[]; more: string[] } {
    const all = [...v.resistance.map((label) => ({ label, disease: true })), ...v.tolerance.map((label) => ({ label, disease: false }))];
    return { shown: all.slice(0, 2), more: all.slice(2).map((t) => t.label) };
  }

  /** Maturity bar, relative to the slowest variety of this crop. */
  protected maturityPct(v: VarietySummary): number {
    return Math.max(8, Math.round((v.maturityDays / this.maxDays()) * 100));
  }
  protected onQuery(e: Event): void {
    this.query.set((e.target as HTMLInputElement).value);
  }

  /** Download the rows on screen as CSV, with the data sources in the last lines. */
  protected exportList(): void {
    const head = ['SeedID', 'Variety', 'Type', 'Maturity (days)', 'Field yield q/ha', 'Claim q/ha', 'Resistance', 'Tolerance', 'Zones', 'Climate-resilient', 'Suitability', 'Seed q (Sathi)', 'Status'];
    const cell = (x: unknown) => `"${String(x ?? '').replace(/"/g, '""')}"`;
    const lines = this.rows().map((v) => [v.seedId, v.name, v.type, v.maturityDays, v.yieldField ?? '', v.yieldClaim, v.resistance.join('; '), v.tolerance.join('; '),
      v.agroZones.join('; '), v.climateResilient ? 'Yes' : 'No', v.suitability ?? '', v.seedQuintals ?? '', v.status].map(cell).join(','));
    const foot = ['', `"${this.ctx.cropLabel()} varieties for ${this.ctx.placeLabel()}, ${this.ctx.season()}"`, ...this.sources.map((s) => cell(`${s.label}: ${s.value}`))];
    const blob = new Blob(['﻿' + [head.map(cell).join(','), ...lines, ...foot].join('\r\n')], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `intelpulse-${this.ctx.crop()}-varieties.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  }

}
