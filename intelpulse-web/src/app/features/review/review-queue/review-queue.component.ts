import { ChangeDetectionStrategy, Component, computed, inject, linkedSignal, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Router, RouterLink } from '@angular/router';
import { catchError, map, of } from 'rxjs';
import { ReviewApi } from '../../../core/api/review.api';
import { QueueType, ReviewQueue } from '../../../core/models/review.model';
import { ContextStore } from '../../../core/context/context.store';
import { ConfKey, HIGH, LOW, QueueRow, queueRows } from '../../../core/review/queue-order';
import { ReviewProgress } from '../../../core/review/review-progress.store';
import { Icon } from '../../../shared/components/icon.component';
import { Select, SelectOption } from '../../../shared/components/select.component';

type Load = { state: 'loading' } | { state: 'ok'; q: ReviewQueue } | { state: 'error' };
type DueKey = 'all' | 'overdue' | 'soon' | 'week';
type CropKey = 'all' | 'pigeon-pea' | 'black-gram';
type SortKey = 'priority' | 'due' | 'confidence' | 'newest';

type Row = QueueRow;

/** Labels, icons and default SLA (working days) per item type: ICRISAT validation note B3. */
const TYPES: Record<QueueType, { label: string; icon: string; sla: number }> = {
  variety: { label: 'New variety profile', icon: 'sprout', sla: 10 },
  'variety-update': { label: 'Variety profile update', icon: 'sprout', sla: 10 },
  pop: { label: 'AI-drafted PoP', icon: 'notebook-text', sla: 7 },
  suitability: { label: 'Suitability update', icon: 'land-plot', sla: 7 },
  advisory: { label: 'Edited advisory', icon: 'megaphone', sla: 2 },
  dataset: { label: 'Dataset', icon: 'database', sla: 5 },
  publication: { label: 'Publication', icon: 'file-text', sla: 5 },
};

/**
 * Review queue (21), UX pack Journey 3 stage 1 / flow F3.
 * Sorted by priority (overdue, due soon, low AI confidence, then due date); filters by type, crop, due date and confidence.
 * Items from the reviewer's own institution are never shown (separation of duties). J / K move between rows, Enter opens.
 */
@Component({
  selector: 'ip-review-queue',
  imports: [RouterLink, Icon, Select],
  templateUrl: './review-queue.component.html',
  styleUrl: './review-queue.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(document:keydown)': 'onKey($event)' },
})
export class ReviewQueuePage {
  private readonly api = inject(ReviewApi);
  private readonly router = inject(Router);
  private readonly ctx = inject(ContextStore);
  private readonly progress = inject(ReviewProgress);

  protected readonly load = toSignal(
    this.api.queue().pipe(map((q): Load => ({ state: 'ok', q })), catchError(() => of<Load>({ state: 'error' }))),
    { initialValue: { state: 'loading' } as Load },
  );
  protected readonly queue = computed(() => { const l = this.load(); return l.state === 'ok' ? l.q : null; });
  protected readonly types = TYPES;
  protected readonly typeKeys = Object.keys(TYPES) as QueueType[];

  // ── Rows ─────────────────────────────────────────────────────────────────────
  /** Separation of duties: items from the reviewer's own institution are hidden. */
  protected readonly hidden = computed(() => { const q = this.queue(); return q ? q.items.filter((i) => i.org === q.reviewer.org) : []; });
  /** Open items: own-institution items left out, decided ones moved to "done today". */
  private readonly mine = computed<Row[]>(() => {
    const q = this.queue();
    if (!q) return [];
    const done = this.progress.decided();
    return queueRows(q).filter((r) => !done.has(r.id));
  });
  protected readonly doneToday = this.progress.count;

  // ── Filters ──────────────────────────────────────────────────────────────────
  protected readonly query = signal('');
  protected readonly typeSel = signal(new Set<QueueType>());
  /** Follows the crop in the top bar (and resets when it changes); the reviewer can widen it to both crops here. */
  protected readonly crop = linkedSignal<CropKey>(() => this.ctx.crop());
  protected readonly due = signal<DueKey>('all');
  protected readonly confSel = signal(new Set<ConfKey>());
  protected readonly sort = signal<SortKey>('priority');
  protected readonly filtersOpen = signal(false);

  protected readonly cropOptions: { key: CropKey; label: string }[] = [
    { key: 'all', label: 'Both crops' }, { key: 'pigeon-pea', label: 'Pigeon pea' }, { key: 'black-gram', label: 'Black gram' },
  ];
  protected readonly dueOptions: { key: DueKey; label: string }[] = [
    { key: 'all', label: 'Any time' }, { key: 'overdue', label: 'Overdue' }, { key: 'soon', label: 'Due in 2 days' }, { key: 'week', label: 'Due this week' },
  ];
  protected readonly confOptions: { key: ConfKey; label: string; hint: string }[] = [
    { key: 'low', label: 'Low', hint: `under ${LOW}%` }, { key: 'medium', label: 'Medium', hint: `${LOW}–${HIGH - 1}%` },
    { key: 'high', label: 'High', hint: `${HIGH}% and over` }, { key: 'none', label: 'No AI step', hint: '' },
  ];
  protected readonly sortOptions: SelectOption<SortKey>[] = [
    { value: 'priority', label: 'Priority' }, { value: 'due', label: 'Due date' }, { value: 'confidence', label: 'AI confidence' }, { value: 'newest', label: 'Newest' },
  ];
  private readonly openGroups = signal(new Set<string>(['type', 'due']));
  protected isOpen(k: string): boolean { return this.openGroups().has(k); }
  protected toggleGroup(k: string): void { this.openGroups.update((s) => { const n = new Set(s); n.has(k) ? n.delete(k) : n.add(k); return n; }); }
  protected toggleSet<T>(sig: ReturnType<typeof signal<Set<T>>>, v: T): void { sig.update((s) => { const n = new Set(s); n.has(v) ? n.delete(v) : n.add(v); return n; }); }

  private passDue(r: Row, d: DueKey): boolean {
    return d === 'all' || (d === 'overdue' ? r.daysLeft < 0 : d === 'soon' ? r.daysLeft <= 2 : r.daysLeft <= 7);
  }
  /** Count per type with every other filter applied, so the numbers say what ticking a box would show. */
  protected readonly typeCounts = computed(() => {
    const c = {} as Record<QueueType, number>;
    for (const k of this.typeKeys) c[k] = 0;
    for (const r of this.mine()) if (this.passAll(r, true)) c[r.type]++;
    return c;
  });
  private passAll(r: Row, skipType = false): boolean {
    const q = this.query().trim().toLowerCase();
    return (skipType || !this.typeSel().size || this.typeSel().has(r.type))
      && (this.crop() === 'all' || r.crop === this.crop())
      && this.passDue(r, this.due())
      && (!this.confSel().size || this.confSel().has(r.conf))
      && (!q || `${r.title} ${r.id} ${r.by} ${r.org}`.toLowerCase().includes(q));
  }
  protected readonly rows = computed(() => {
    const list = this.mine().filter((r) => this.passAll(r));
    const by: Record<SortKey, (a: Row, b: Row) => number> = {
      priority: (a, b) => a.rank - b.rank,
      due: (a, b) => a.daysLeft - b.daysLeft,
      confidence: (a, b) => (a.confidence ?? 101) - (b.confidence ?? 101),
      newest: (a, b) => b.submitted.localeCompare(a.submitted),
    };
    return [...list].sort(by[this.sort()]);
  });

  protected readonly filterCount = computed(() =>
    this.typeSel().size + this.confSel().size + (this.crop() !== 'all' ? 1 : 0) + (this.due() !== 'all' ? 1 : 0) + (this.query().trim() ? 1 : 0));
  protected readonly chips = computed(() => {
    const out: { label: string; clear: () => void }[] = [];
    for (const t of this.typeSel()) out.push({ label: TYPES[t].label, clear: () => this.toggleSet(this.typeSel, t) });
    if (this.crop() !== 'all') out.push({ label: this.cropOptions.find((c) => c.key === this.crop())!.label, clear: () => this.crop.set('all') });
    if (this.due() !== 'all') out.push({ label: this.dueOptions.find((d) => d.key === this.due())!.label, clear: () => this.due.set('all') });
    for (const c of this.confSel()) out.push({ label: `${this.confOptions.find((o) => o.key === c)!.label} confidence`, clear: () => this.toggleSet(this.confSel, c) });
    if (this.query().trim()) out.push({ label: `“${this.query().trim()}”`, clear: () => this.query.set('') });
    return out;
  });
  protected clearAll(): void {
    this.typeSel.set(new Set()); this.confSel.set(new Set()); this.crop.set('all'); this.due.set('all'); this.query.set('');
  }
  protected readonly groups = computed(() => [
    { key: 'type', label: 'Item type', count: this.typeSel().size },
    { key: 'due', label: 'Due', count: this.due() === 'all' ? 0 : 1 },
    { key: 'conf', label: 'AI confidence', count: this.confSel().size },
    { key: 'crop', label: 'Crop', count: this.crop() === 'all' ? 0 : 1 },
  ]);

  // ── Summary cards (counts by SLA, UX Step 3) ────────────────────────────────
  /** Open items for the crop in scope; the summary cards count these. */
  private readonly scoped = computed(() => this.mine().filter((r) => this.crop() === 'all' || r.crop === this.crop()));
  /** Items the crop scope leaves out, so urgent work on the other crop is never silently hidden. */
  protected readonly otherCrop = computed(() => {
    if (this.crop() === 'all') return null;
    const rest = this.mine().filter((r) => r.crop !== this.crop());
    return rest.length ? { n: rest.length, overdue: rest.filter((r) => r.daysLeft < 0).length, soon: rest.filter((r) => r.daysLeft >= 0 && r.daysLeft <= 2).length, label: this.crop() === 'pigeon-pea' ? 'black gram' : 'pigeon pea' } : null;
  });
  protected readonly cropLabel = computed(() => this.crop() === 'pigeon-pea' ? 'Pigeon pea' : this.crop() === 'black-gram' ? 'Black gram' : 'Both crops');
  protected readonly summary = computed(() => {
    const m = this.scoped();
    return {
      total: m.length,
      overdue: m.filter((r) => r.daysLeft < 0).length,
      soon: m.filter((r) => r.daysLeft >= 0 && r.daysLeft <= 2).length,
      low: m.filter((r) => r.conf === 'low').length,
      resubmitted: m.filter((r) => r.round > 1).length,
      byType: this.typeKeys.map((k) => ({ k, n: m.filter((r) => r.type === k).length })).filter((x) => x.n),
    };
  });
  /** Keeps the crop scope: the cards count the crop in scope. */
  private clearKeepCrop(): void { const c = this.crop(); this.clearAll(); this.crop.set(c); }
  protected showUrgent(): void { this.clearKeepCrop(); this.due.set('soon'); this.sort.set('due'); }
  protected showOverdue(): void { this.clearKeepCrop(); this.due.set('overdue'); }
  protected showLow(): void { this.clearKeepCrop(); this.confSel.set(new Set<ConfKey>(['low'])); this.sort.set('confidence'); }

  // ── Row text ─────────────────────────────────────────────────────────────────
  protected dueText(r: Row): string {
    if (r.daysLeft < 0) return `${-r.daysLeft} ${r.daysLeft === -1 ? 'day' : 'days'} overdue`;
    if (r.daysLeft === 0) return 'Due today';
    if (r.daysLeft === 1) return 'Due tomorrow';
    return `${r.daysLeft} days left`;
  }
  /** Due cell: a chip only when it is urgent (overdue, today, within 2 days); otherwise the plain date. One place for urgency, no duplicate column. */
  protected dueChip(r: Row): { label: string; tone: string } | null {
    if (r.daysLeft < 0) return { label: this.dueText(r), tone: 'danger' };
    if (r.daysLeft <= 2) return { label: r.daysLeft === 2 ? 'In 2 days' : this.dueText(r), tone: 'warning' };
    return null;
  }
  /** Second line under the item name: type, crop and, for two-reviewer items, where the approvals stand. */
  protected secLine(r: Row): string {
    // The crop only when both crops are listed; with one crop in scope it would repeat on every row.
    const crop = this.crop() === 'all' ? ` · ${r.crop === 'pigeon-pea' ? 'Pigeon pea' : 'Black gram'}` : '';
    const revs = r.reviewers ? ` · ${r.reviewers.approved ? `${r.reviewers.approved}/${r.reviewers.total} approved` : `${r.reviewers.total} reviewers`}` : '';
    return `${TYPES[r.type].label}${crop}${revs}`;
  }
  /** Tags: 1 shown, the rest as +n (same rule as the Varieties list). */
  protected tagsOf(r: Row): { shown: string[]; more: string[] } { return { shown: r.tags.slice(0, 1), more: r.tags.slice(1) }; }
  protected date(iso: string): string { return new Date(iso).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }); }
  protected link(r: Row): string { return `/review/items/${r.id}`; }

  // ── Keyboard: J / K move, Enter opens (persona: wants keyboard shortcuts) ─────
  protected readonly cursor = signal(-1);
  protected onKey(e: KeyboardEvent): void {
    const t = e.target as HTMLElement;
    if (e.ctrlKey || e.metaKey || e.altKey || t.closest('input, textarea, select, [contenteditable], .ip-select')) return;
    const n = this.rows().length;
    if (!n) return;
    const k = e.key.toLowerCase();
    if (k === 'j' || k === 'k') {
      e.preventDefault();
      this.cursor.update((c) => Math.max(0, Math.min(n - 1, c + (k === 'j' ? 1 : -1))));
      queueMicrotask(() => document.querySelector(`[data-row="${this.cursor()}"]`)?.scrollIntoView({ block: 'nearest' }));
    } else if (k === 'enter' && this.cursor() >= 0 && !t.closest('a, button')) {
      e.preventDefault();
      this.router.navigateByUrl(this.link(this.rows()[this.cursor()]));
    }
  }
  protected reload(): void { location.reload(); }
  protected openRow(r: Row, e: MouseEvent): void {
    if ((e.target as HTMLElement).closest('a, button, input')) return;
    this.router.navigateByUrl(this.link(r));
  }
}
