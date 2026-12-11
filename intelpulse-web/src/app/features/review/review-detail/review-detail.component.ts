import { ChangeDetectionStrategy, Component, computed, effect, inject, input, linkedSignal, signal, untracked } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { catchError, map, of, startWith, switchMap } from 'rxjs';
import { ReviewApi } from '../../../core/api/review.api';
import { byPriority, queueRows } from '../../../core/review/queue-order';
import { ReviewProgress } from '../../../core/review/review-progress.store';
import { Citation, Confidence, DraftField, ReviewItem } from '../../../core/models/review.model';
import { SessionStore } from '../../../core/session/session.store';
import { Icon } from '../../../shared/components/icon.component';
import { StatusChip } from '../../../shared/components/status-chip.component';

type Load = { state: 'loading' } | { state: 'ok'; r: ReviewItem } | { state: 'missing' };
type Tab = 'draft' | 'evidence' | 'changes' | 'history';
type Mode = 'changes' | 'reject' | 'approve';
interface Decision { kind: 'approved' | 'changes' | 'reject'; reasons: string[]; note: string; at: string; tags: string[]; next: string }

/**
 * Review detail (22), UX pack Journey 3 / flow F3.
 * Split view: AI draft on the left with a citation on every field, the cited source page on the right.
 * Evidence tab: claim vs observed. Decision bar: approve, request changes or reject (reason required).
 * Inline edits are kept as a diff that goes with the decision into Version history (23).
 */
@Component({
  selector: 'ip-review-detail',
  imports: [RouterLink, Icon, StatusChip],
  templateUrl: './review-detail.component.html',
  styleUrl: './review-detail.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ReviewDetail {
  private readonly api = inject(ReviewApi);
  protected readonly session = inject(SessionStore);
  readonly id = input.required<string>();

  protected readonly load = toSignal(
    toObservable(this.id).pipe(
      switchMap((id) =>
        this.api.get(id).pipe(
          map((r): Load => ({ state: 'ok', r })),
          catchError(() => of<Load>({ state: 'missing' })),
          startWith<Load>({ state: 'loading' }),
        ),
      ),
    ),
    { initialValue: { state: 'loading' } as Load },
  );
  protected readonly item = computed(() => { const l = this.load(); return l.state === 'ok' ? l.r : null; });

  protected readonly tabs: { key: Tab; label: string }[] = [
    { key: 'draft', label: 'Draft and sources' },
    { key: 'evidence', label: 'Evidence' },
    { key: 'changes', label: 'Your edits' },
    { key: 'history', label: 'History' },
  ];
  protected readonly tab = signal<Tab>('draft');
  /** Evidence (claim vs trials) only exists for variety items. */
  protected readonly visibleTabs = computed(() => this.tabs.filter((t) => t.key !== 'evidence' || !!this.item()?.evidence));

  /** Only reviewers (and the master demo role) decide; everyone else sees the item read-only. */
  protected readonly canDecide = computed(() => ['reviewer', 'master'].includes(this.session.role()));

  // ── Citations: the selected one opens in the source pane ──────────────────────
  protected readonly active = signal<{ field: string; cite: Citation } | null>(null);
  protected readonly current = computed(() => {
    const a = this.active();
    if (a) return a;
    const first = this.item()?.fields.find((f) => f.cites.length);
    return first ? { field: first.key, cite: first.cites[0] } : null;
  });
  protected readonly currentSource = computed(() => {
    const c = this.current();
    return c ? this.item()?.sources.find((s) => s.id === c.cite.src) ?? null : null;
  });
  /** Label of the field whose source is open, for the source pane heading. */
  protected readonly currentField = computed(() => {
    const c = this.current();
    return c ? this.item()?.fields.find((f) => f.key === c.field)?.label ?? '' : '';
  });
  protected srcIndex(id: string): number {
    return (this.item()?.sources.findIndex((s) => s.id === id) ?? -1) + 1;
  }
  protected openCite(field: string, cite: Citation): void {
    this.active.set({ field, cite });
    // Below 1200 px the source pane sits under the draft: bring it into view.
    if (window.matchMedia('(max-width: 1199.98px)').matches) {
      queueMicrotask(() => document.getElementById('source-pane')?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
    }
  }

  protected readonly confText: Record<Confidence, string> = { high: 'High', medium: 'Medium', low: 'Low' };
  protected readonly counts = computed(() => {
    const f = this.item()?.fields ?? [];
    return { low: f.filter((x) => x.confidence === 'low').length, flagged: f.filter((x) => x.flag).length, unsourced: f.filter((x) => !x.cites.length).length };
  });

  // ── Inline edits (kept as a diff) ─────────────────────────────────────────────
  protected readonly edits = signal<Record<string, string>>({});
  protected readonly editing = signal<string | null>(null);
  protected readonly draftValue = signal('');
  protected valueOf(f: DraftField): string { return this.edits()[f.key] ?? f.value; }
  protected isEdited(f: DraftField): boolean { const e = this.edits()[f.key]; return e !== undefined && e !== f.value; }
  protected startEdit(f: DraftField): void { this.editing.set(f.key); this.draftValue.set(this.valueOf(f)); }
  protected saveEdit(f: DraftField): void {
    const v = this.draftValue().trim();
    this.edits.update((e) => { const n = { ...e }; if (!v || v === f.value) delete n[f.key]; else n[f.key] = v; return n; });
    this.editing.set(null);
  }
  protected undoEdit(f: DraftField): void { this.edits.update((e) => { const n = { ...e }; delete n[f.key]; return n; }); }
  protected readonly diff = computed(() => (this.item()?.fields ?? []).filter((f) => this.isEdited(f)).map((f) => ({ f, to: this.edits()[f.key] })));

  // ── Evidence: claim vs observed ───────────────────────────────────────────────
  protected readonly yMax = 25;
  protected readonly yTicks = [0, 5, 10, 15, 20, 25];
  protected pct(v: number): number { return (v / this.yMax) * 100; }
  protected readonly ev = computed(() => {
    const e = this.item()?.evidence;
    if (!e) return null;
    const gapOf = (v: number) => Math.round(((e.claim - v) / e.claim) * 100);
    const rows = e.rows.map((r) => ({ ...r, gap: gapOf(r.observed), cceGap: r.cce !== undefined ? gapOf(r.cce) : null }));
    const plots = rows.reduce((a, r) => a + r.plots, 0);
    const avg = rows.reduce((a, r) => a + r.observed * r.plots, 0) / (plots || 1);
    // CCE: weighted by the number of crop-cuts in each district
    const cceRows = rows.filter((r) => r.cce !== undefined);
    const cuts = cceRows.reduce((a, r) => a + (r.cceN ?? 1), 0);
    const cceAvg = cceRows.length ? cceRows.reduce((a, r) => a + r.cce! * (r.cceN ?? 1), 0) / cuts : null;
    return {
      ...e, rows, plots, avg: avg.toFixed(1), gap: gapOf(avg),
      hasCce: cceAvg !== null, cuts, cceAvg: cceAvg?.toFixed(1) ?? '', cceGap: cceAvg !== null ? gapOf(cceAvg) : 0,
    };
  });

  // ── Recommendation tags (proposal Module 4) ───────────────────────────────────
  /** Starts as the AI's suggestion for the item; the reviewer confirms or changes it before deciding. */
  protected readonly tags = linkedSignal(() => new Set(this.item()?.recTags?.flatMap((g) => g.picked) ?? []));
  protected readonly suggested = computed(() => new Set(this.item()?.recTags?.flatMap((g) => g.picked) ?? []));
  protected readonly canTag = computed(() => this.canDecide() && !this.decision());
  protected toggleTag(t: string): void {
    if (!this.canTag()) return;
    this.tags.update((s) => { const n = new Set(s); n.has(t) ? n.delete(t) : n.add(t); return n; });
  }
  protected readonly tagsChanged = computed(() => {
    const a = this.tags(), b = this.suggested();
    return a.size !== b.size || [...a].some((t) => !b.has(t));
  });
  protected resetTags(): void { this.tags.set(new Set(this.suggested())); }

  /** Journey 3, stage 6: who hears about an approval and what refreshes. */
  protected readonly nextSteps = computed(() => {
    const r = this.item();
    if (!r) return '';
    const waiting = r.reviewers.filter((p) => p.state === 'pending').map((p) => p.name);
    if (waiting.length) return `${waiting.join(' and ')} asked for the second approval; ${r.returnTo} will be told when it goes live.`;
    const steps = [`${r.returnTo} notified`, 'registry and APIs refreshed'];
    if (r.impact.some((i) => i.startsWith('VISTAAR'))) steps.push('VISTAAR updated');
    return steps.join(', ').replace(/^./, (c) => c.toUpperCase()) + '.';
  });

  /** Document detail (6), opened at the cited page. Planned screen: lands on its placeholder until built. */
  protected readonly docLink = '/knowledge/screen/6';

  // ── Decision bar ──────────────────────────────────────────────────────────────
  protected readonly mode = signal<Mode | null>(null);
  protected readonly picked = signal<Set<string>>(new Set());
  protected readonly note = signal('');
  protected readonly decision = signal<Decision | null>(null);
  protected readonly toast = signal<string | null>(null);
  private readonly progress = inject(ReviewProgress);
  /** The queue, for "Next item": same priority order as Review queue (21), decided items and this one left out. */
  private readonly queue = toSignal(this.api.queue().pipe(catchError(() => of(null))), { initialValue: null });
  protected readonly nextItem = computed(() => {
    const q = this.queue(), id = this.item()?.id, done = this.progress.decided();
    if (!q) return null;
    return queueRows(q).filter((r) => r.id !== id && !done.has(r.id)).sort(byPriority)[0] ?? null;
  });
  /** Fields the approve check lists: no source, or low AI confidence. */
  protected readonly risky = computed(() => (this.item()?.fields ?? []).filter((f) => !f.cites.length || f.confidence === 'low'));
  /** Header chip: urgency stays visible on the item (overdue, or due today). */
  protected readonly urgent = computed(() => {
    const t = this.item()?.dueText ?? '';
    return /overdue/i.test(t) ? { label: t.replace(/^./, (c) => c.toUpperCase()), tone: 'danger' } : /today/i.test(t) ? { label: 'Due today', tone: 'warning' } : null;
  });
  protected goEvidence(): void {
    this.tab.set('evidence');
    queueMicrotask(() => document.querySelector('.ip-tabs')?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  }
  /** "Next item" reuses this page: start each item fresh (no decision, edits, open panel or citation from the last one). */
  private readonly resetOnItem = effect(() => {
    this.item()?.id;
    untracked(() => {
      this.decision.set(null); this.mode.set(null); this.picked.set(new Set()); this.note.set('');
      this.edits.set({}); this.editing.set(null); this.active.set(null); this.tab.set('draft');
    });
  });
  protected goTags(): void { document.getElementById('tg-h')?.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
  protected readonly canSend = computed(() => this.mode() === 'approve' || this.picked().size > 0 || this.note().trim().length >= 10);

  protected openMode(m: Mode): void { this.mode.set(this.mode() === m ? null : m); this.picked.set(new Set()); this.note.set(''); }
  protected togglePick(r: string): void { this.picked.update((s) => { const n = new Set(s); n.has(r) ? n.delete(r) : n.add(r); return n; }); }
  private stamp(): string { return new Date().toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }); }
  private flash(msg: string): void { this.toast.set(msg); setTimeout(() => this.toast.set(null), 4000); }

  protected approve(): void {
    const next = this.nextSteps();
    this.decision.set({ kind: 'approved', reasons: [], note: '', at: this.stamp(), tags: [...this.tags()], next });
    this.mode.set(null);
    this.progress.decide(this.item()!.id, 'approved');
    this.flash(`Approved. ${next}`);
  }
  protected send(): void {
    const m = this.mode();
    if (!m || !this.canSend()) return;
    if (m === 'approve') { this.approve(); return; }
    this.decision.set({ kind: m, reasons: [...this.picked()], note: this.note().trim(), at: this.stamp(), tags: [...this.tags()], next: '' });
    this.progress.decide(this.item()!.id, m);
    this.mode.set(null);
    const to = this.item()?.returnTo ?? 'The submitter';
    this.flash(m === 'reject' ? `Rejected. ${to} has been told why.` : `Sent back to ${to} with your reasons.`);
  }
  protected undoDecision(): void { const id = this.item()?.id; this.decision.set(null); if (id) this.progress.undo(id); }
}
