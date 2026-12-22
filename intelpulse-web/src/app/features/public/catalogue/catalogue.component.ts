import { ChangeDetectionStrategy, Component, computed, effect, inject, signal, WritableSignal } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Icon } from '../../../shared/components/icon.component';
import { Select, SelectOption } from '../../../shared/components/select.component';
import { VarietyCard } from '../variety-card/variety-card.component';
import { VarietyApi } from '../../../core/api/variety.api';
import { MaturityGroup, PublicVariety } from '../../../core/models/variety.model';

type CropKey = 'all' | 'pigeon-pea' | 'black-gram';
type SortKey = 'name' | 'newest' | 'shortest' | 'yield';
type ReleaseKey = 'any' | 'recent' | 'mid' | 'old';
type DurationKey = 'all' | MaturityGroup;

interface Chip { label: string; clear: () => void }

const CROP_LABEL: Record<string, string> = { 'pigeon-pea': 'Pigeon pea', 'black-gram': 'Black gram' };
const SEED_LABEL: Record<string, string> = { available: 'Available', limited: 'Limited', unlisted: 'Not listed' };
const RELEASE: Record<ReleaseKey, { label: string; test: (y: number) => boolean }> = {
  any: { label: 'Any year', test: () => true },
  recent: { label: '2015 or later', test: (y) => y >= 2015 },
  mid: { label: '2005 to 2014', test: (y) => y >= 2005 && y < 2015 },
  old: { label: 'Before 2005', test: (y) => y < 2005 },
};
/** Maturity bands per crop (UX pack, indicative until ICRISAT confirms). */
const BANDS: Record<CropKey, Record<MaturityGroup, string>> = {
  all: { early: '', medium: '', late: '' },
  'pigeon-pea': { early: 'under 140 d', medium: '140–180 d', late: 'over 180 d' },
  'black-gram': { early: 'under 75 d', medium: '75–85 d', late: 'over 85 d' },
};
const PAGE = 12;

/**
 * Screen 65 · Public variety catalogue. Published records only; seed status without quantities.
 * The filter panel and toolbar reuse the officer Varieties list patterns (screen 11): ip-card filter column with
 * ip-input search, crop segment, ip-collapse groups of Bootstrap checks and radios, then a toolbar with the total,
 * removable chips and the ip-select sort. Crop, search and state live in the URL.
 */
@Component({
  selector: 'ip-catalogue',
  imports: [Icon, Select, RouterLink, VarietyCard],
  templateUrl: './catalogue.component.html',
  styleUrl: './catalogue.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Catalogue {
  private readonly api = inject(VarietyApi);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  protected readonly all = toSignal(this.api.catalogue());
  protected readonly loading = computed(() => this.all() === undefined);

  // Filters
  protected readonly q = signal('');
  protected readonly crop = signal<CropKey>('all');
  protected readonly duration = signal<DurationKey>('all');
  protected readonly release = signal<ReleaseKey>('any');
  protected readonly climateOnly = signal(false);
  protected readonly states = signal(new Set<string>());
  protected readonly seasons = signal(new Set<string>());
  protected readonly stresses = signal(new Set<string>());
  protected readonly seed = signal(new Set<string>());
  protected readonly types = signal(new Set<string>());
  protected readonly insts = signal(new Set<string>());

  protected readonly sort = signal<SortKey>('name');
  protected readonly view = signal<'grid' | 'list'>('grid');
  protected readonly page = signal(1);
  protected readonly filtersOpen = signal(false);
  /** Phones show cards only (the view switch is hidden there), as the officer list does. */
  protected readonly narrow = signal(typeof matchMedia !== 'undefined' && matchMedia('(max-width: 575.98px)').matches);

  protected readonly sortOptions: SelectOption<SortKey>[] = [
    { value: 'name', label: 'Name, A to Z' },
    { value: 'newest', label: 'Newest release' },
    { value: 'shortest', label: 'Shortest duration' },
    { value: 'yield', label: 'Highest field yield' },
  ];
  protected readonly releaseOptions = (Object.keys(RELEASE) as ReleaseKey[]).map((k) => ({ key: k, label: RELEASE[k].label }));
  protected readonly cropLabel = CROP_LABEL;
  protected readonly seedLabel = SEED_LABEL;
  protected readonly seedOptions = ['available', 'limited', 'unlisted'];

  constructor() {
    const p = this.route.snapshot.queryParamMap;
    const c = p.get('crop');
    if (c === 'pigeon-pea' || c === 'black-gram') this.crop.set(c);
    this.q.set(p.get('q') ?? '');
    const st = p.get('state');
    if (st) this.states.set(new Set(st.split(',')));
    // A search sent from the header while this page is open arrives as a new ?q=
    this.route.queryParamMap.pipe(takeUntilDestroyed()).subscribe((m) => {
      const nq = m.get('q') ?? '';
      if (nq !== this.q().trim()) this.q.set(nq);
    });
    // Keep crop, search and state in the URL so a filtered list can be shared
    effect(() => {
      const queryParams = { crop: this.crop() === 'all' ? null : this.crop(), q: this.q().trim() || null, state: [...this.states()].join(',') || null };
      void this.router.navigate([], { queryParams, replaceUrl: true });
    });
    if (typeof matchMedia !== 'undefined') {
      const mq = matchMedia('(max-width: 575.98px)');
      mq.addEventListener('change', (e) => this.narrow.set(e.matches));
    }
    // Any filter change goes back to page 1
    effect(() => { this.q(); this.crop(); this.duration(); this.release(); this.climateOnly(); this.states(); this.seasons(); this.stresses(); this.seed(); this.types(); this.insts(); this.sort(); this.page.set(1); });
    // A group with a filter applied (from the URL) opens on load, as on the officer list
    for (const g of this.groups()) if (g.count) this.openGroups.update((o) => new Set(o).add(g.key));
  }

  // Items for the chosen crop: the base for every option list
  private readonly cropItems = computed(() => (this.all() ?? []).filter((v) => this.crop() === 'all' || v.crop === this.crop()));
  protected readonly cropCounts = computed(() => {
    const a = this.all() ?? [];
    return { all: a.length, 'pigeon-pea': a.filter((v) => v.crop === 'pigeon-pea').length, 'black-gram': a.filter((v) => v.crop === 'black-gram').length };
  });

  private uniq(pick: (v: PublicVariety) => string[], order?: string[]): string[] {
    const set = new Set<string>();
    for (const v of this.cropItems()) for (const s of pick(v)) set.add(s);
    const keys = [...set];
    return keys.sort(order ? (a, b) => order.indexOf(a) - order.indexOf(b) : (a, b) => a.localeCompare(b));
  }
  /** State filter offers only these three states (product decision, 2026-12-14). */
  protected readonly stateOptions = computed(() => ['Odisha', 'Karnataka', 'Uttar Pradesh']);
  protected readonly seasonOptions = computed(() => this.uniq((v) => v.seasons, ['Kharif', 'Rabi', 'Summer']));
  protected readonly diseaseOptions = computed(() => this.uniq((v) => v.resistance));
  protected readonly toleranceOptions = computed(() => this.uniq((v) => v.tolerance));
  protected readonly typeOptions = computed(() => this.uniq((v) => [v.type]));
  protected readonly instOptions = computed(() => this.uniq((v) => [v.releasedBy]));
  protected readonly durationOptions = computed(() => {
    const b = BANDS[this.crop()];
    return [
      { key: 'all' as DurationKey, label: 'Any duration', hint: '' },
      { key: 'early' as DurationKey, label: 'Early', hint: b.early },
      { key: 'medium' as DurationKey, label: 'Medium', hint: b.medium },
      { key: 'late' as DurationKey, label: 'Late', hint: b.late },
    ];
  });

  /** Collapsible filter groups. Duration and stress start open, as on the officer list. */
  private readonly openGroups = signal(new Set<string>(['duration', 'stress']));
  protected readonly groups = computed(() => [
    { key: 'duration', label: 'Duration', count: this.duration() === 'all' ? 0 : 1 },
    { key: 'state', label: 'State', count: this.states().size },
    { key: 'season', label: 'Season', count: this.seasons().size },
    { key: 'stress', label: 'Stress tolerance', count: this.stresses().size },
    { key: 'seed', label: 'Seed availability', count: this.seed().size },
    { key: 'release', label: 'Release', count: (this.release() === 'any' ? 0 : 1) + this.insts().size },
    { key: 'more', label: 'More options', count: this.types().size + (this.climateOnly() ? 1 : 0) },
  ]);
  protected isOpen(key: string): boolean { return this.openGroups().has(key); }
  protected toggleGroup(key: string): void { this.toggle(this.openGroups, key); }

  protected toggle(set: WritableSignal<Set<string>>, v: string): void {
    set.update((s) => { const n = new Set(s); if (n.has(v)) n.delete(v); else n.add(v); return n; });
  }

  protected readonly rows = computed(() => {
    const q = this.q().trim().toLowerCase();
    const any = (sel: Set<string>, vals: string[]) => !sel.size || vals.some((x) => sel.has(x));
    const list = this.cropItems().filter((v) =>
      (!q || [v.name, v.aka ?? '', v.seedId, v.releasedBy].some((s) => s.toLowerCase().includes(q))) &&
      (this.duration() === 'all' || v.maturityGroup === this.duration()) &&
      RELEASE[this.release()].test(v.releasedYear) &&
      (!this.climateOnly() || v.climateResilient) &&
      any(this.states(), v.states) && any(this.seasons(), v.seasons) && any(this.stresses(), [...v.resistance, ...v.tolerance]) &&
      any(this.seed(), [v.seed]) && any(this.types(), [v.type]) && any(this.insts(), [v.releasedBy]));
    const by: Record<SortKey, (a: PublicVariety, b: PublicVariety) => number> = {
      name: (a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }),
      newest: (a, b) => b.releasedYear - a.releasedYear,
      shortest: (a, b) => a.maturityDays - b.maturityDays,
      yield: (a, b) => b.fieldYield - a.fieldYield,
    };
    return [...list].sort(by[this.sort()]);
  });

  protected readonly pages = computed(() => Math.max(1, Math.ceil(this.rows().length / PAGE)));
  protected readonly paged = computed(() => this.rows().slice((this.page() - 1) * PAGE, this.page() * PAGE));
  protected readonly pageList = computed(() => Array.from({ length: this.pages() }, (_, i) => i + 1));

  protected readonly chips = computed<Chip[]>(() => {
    const out: Chip[] = [];
    const add = (set: WritableSignal<Set<string>>, label: (s: string) => string) => {
      for (const s of set()) out.push({ label: label(s), clear: () => this.toggle(set, s) });
    };
    if (this.q().trim()) out.push({ label: `“${this.q().trim()}”`, clear: () => this.q.set('') });
    if (this.crop() !== 'all') out.push({ label: CROP_LABEL[this.crop()], clear: () => this.setCrop('all') });
    if (this.duration() !== 'all') out.push({ label: `${this.duration()[0].toUpperCase()}${this.duration().slice(1)} duration`, clear: () => this.duration.set('all') });
    add(this.states, (s) => s);
    add(this.seasons, (s) => s);
    add(this.stresses, (s) => s);
    add(this.seed, (s) => `Seed: ${SEED_LABEL[s].toLowerCase()}`);
    if (this.release() !== 'any') out.push({ label: `Released ${RELEASE[this.release()].label.toLowerCase()}`, clear: () => this.release.set('any') });
    add(this.insts, (s) => s);
    add(this.types, (s) => s);
    if (this.climateOnly()) out.push({ label: 'Climate-resilient', clear: () => this.climateOnly.set(false) });
    return out;
  });
  /** Filters applied in the panel (search counts too, as on the officer list). */
  protected readonly filterCount = computed(() => this.chips().length);

  protected setCrop(c: CropKey): void {
    this.crop.set(c);
    // Options that do not exist for the new crop would hide everything, so drop them
    this.stresses.set(new Set());
  }
  protected clearAll(): void {
    this.q.set(''); this.crop.set('all'); this.duration.set('all'); this.release.set('any'); this.climateOnly.set(false);
    for (const s of [this.states, this.seasons, this.stresses, this.seed, this.types, this.insts]) s.set(new Set());
  }
  protected onQuery(e: Event): void { this.q.set((e.target as HTMLInputElement).value); }

  protected goPage(n: number): void {
    this.page.set(Math.min(this.pages(), Math.max(1, n)));
    document.getElementById('cat-results')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  /** Seed status uses the shared status-chip tones. */
  protected seedTone(s: PublicVariety['seed']): string {
    return s === 'available' ? 'success' : s === 'limited' ? 'caution' : 'neutral';
  }
  /** Table tags: the first stress, the rest behind +n (the public table has a narrower column than the officer list). */
  protected stressTags(v: PublicVariety): { shown: string[]; more: string[] } {
    const all = [...v.resistance, ...v.tolerance];
    return { shown: all.slice(0, 1), more: all.slice(1) };
  }
  protected seedIcon(s: PublicVariety['seed']): string {
    return s === 'available' ? 'circle-check' : s === 'limited' ? 'triangle-alert' : 'circle-help';
  }
}
