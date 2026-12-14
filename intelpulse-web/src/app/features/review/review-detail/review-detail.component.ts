import { ChangeDetectionStrategy, Component, computed, effect, inject, input, linkedSignal, signal, untracked } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { ToastService } from '../../../core/toast/toast.service';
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
interface Step { title: string; icon: string; who: string; when: string; note: string; state: 'done' | 'current' | 'pending'; tone?: 'warn' | 'danger' }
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
  imports: [RouterLink, Icon, StatusChip, NgTemplateOutlet],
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
  /** The cited page as the viewer shows it: the text around the passage, or a table with the row highlighted.
      With no stored page text, the other passages cited from the same page stand in, in reading order. */
  protected readonly pageView = computed(() => {
    const c = this.current();
    const r = this.item();
    if (!c || !r) return null;
    const ct = c.cite;
    if (ct.before || ct.after || ct.table) return { section: ct.section ?? '', before: ct.before ?? [], after: ct.after ?? [], table: ct.table ?? null, partial: false };
    const quotes = [...new Set(r.fields.flatMap((f) => f.cites).filter((x) => x.src === ct.src && x.page === ct.page).map((x) => x.quote))];
    const i = quotes.indexOf(ct.quote);
    return { section: ct.section ?? '', before: quotes.slice(0, i), after: quotes.slice(i + 1), table: null, partial: true };
  });
  /** Value of the field whose source is open, for the viewer caption. */
  protected readonly currentValue = computed(() => {
    const c = this.current();
    const f = c ? this.item()?.fields.find((x) => x.key === c.field) : undefined;
    return f ? this.valueOf(f) : '';
  });
  /** What approving does to this field on the registry record. */
  protected changeOf(f: DraftField): 'new' | 'changed' | 'same' | null {
    if (f.before === undefined) return null;
    if (f.before === null) return 'new';
    return f.before === this.valueOf(f) ? 'same' : 'changed';
  }
  protected readonly hasBefore = computed(() => !!this.item()?.fields.some((f) => f.before !== undefined));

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
  // ── Draft list: All / To check ─────────────────────────────────────────────────
  /** "To check" = a field with a warning, no source or low AI confidence. */
  private needsCheck(f: DraftField): boolean { return !!f.flag || !f.cites.length || f.confidence === 'low'; }
  protected readonly fieldFilter = signal<'all' | 'check'>('all');
  protected readonly toCheck = computed(() => (this.item()?.fields ?? []).filter((f) => this.needsCheck(f)));
  protected readonly visibleFields = computed(() => this.fieldFilter() === 'check' ? this.toCheck() : this.item()?.fields ?? []);
  protected readonly whyOpen = signal(false);
  /** Source picker: open a source at the first place the draft cites it. */
  protected citedBy(src: string): boolean { return !!this.item()?.fields.some((f) => f.cites.some((c) => c.src === src)); }
  protected pickSource(src: string): void {
    const f = this.item()?.fields.find((x) => x.cites.some((c) => c.src === src));
    const c = f?.cites.find((x) => x.src === src);
    if (f && c) this.active.set({ field: f.key, cite: c });
  }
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
  protected groupCount(options: string[]): number { const t = this.tags(); return options.filter((o) => t.has(o)).length; }
  protected resetTags(): void { this.tags.set(new Set(this.suggested())); }

  /** Journey 3, stage 6: who hears about an approval and what refreshes. */
  /** History tab: the Lifecycle tracker turned vertical. Steps that happened (done), the one waiting now (current) and what follows (pending). */
  protected readonly steps = computed<Step[]>(() => {
    const r = this.item(); if (!r) return [];
    const d = this.decision();
    const out: Step[] = [...r.history].reverse().map((h) => {
      const w = h.what;
      const [title, icon] = /^Resubmitted/i.test(w) ? ['Resubmitted', 'refresh-cw']
        : /^Assigned/i.test(w) ? ['Reviewers assigned', 'users']
        : /^Draft built/i.test(w) ? ['AI draft built', 'sparkles']
        : ['Submitted', 'send'];
      const note = /^Submitted for review\.?$/i.test(w) ? '' : w;
      return { title, icon, who: h.who, when: h.when, note, state: 'done' as const };
    });
    const waiting = r.reviewers.filter((p) => p.state === 'pending');
    for (const p of r.reviewers.filter((x) => x.state === 'approved')) out.push({ title: 'Approved by ' + p.name, icon: 'circle-check', who: p.org + ' · first of two approvals', when: '', note: '', state: 'done' });
    const live: Step = { title: 'Goes live', icon: 'globe', who: '', when: '', note: r.onApprove, state: 'pending' };
    if (!d) {
      out.push({ title: 'Your review', icon: 'clipboard-check', who: 'You', when: 'Due ' + r.due, note: /overdue/i.test(r.dueText) ? r.dueText.replace(/^./, (c) => c.toUpperCase()) : '', state: 'current' });
      if (waiting.length) out.push({ title: 'Second approval', icon: 'users', who: waiting.map((p) => p.name + ' (' + p.org + ')').join(', '), when: '', note: '', state: 'pending' });
      out.push(live);
    } else if (d.kind === 'approved') {
      out.push({ title: 'You approved', icon: 'circle-check', who: 'You', when: d.at, note: d.tags.length ? 'Tagged: ' + d.tags.join(', ') : '', state: 'done' });
      if (waiting.length) { out.push({ title: 'Second approval', icon: 'users', who: waiting.map((p) => p.name + ' (' + p.org + ')').join(', '), when: 'Waiting', note: '', state: 'current' }); out.push(live); }
      else out.push({ ...live, title: 'Live', when: d.at, note: d.next, state: 'done' });
    } else if (d.kind === 'changes') {
      out.push({ title: 'You requested changes', icon: 'pencil', who: 'You', when: d.at, note: d.reasons.join('; '), state: 'done', tone: 'warn' });
      out.push({ title: 'Waiting for resubmission', icon: 'hourglass', who: r.returnTo, when: '', note: '', state: 'current' });
    } else {
      out.push({ title: 'You rejected', icon: 'x', who: 'You', when: d.at, note: d.reasons.join('; '), state: 'done', tone: 'danger' });
    }
    return out;
  });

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

  // ── Decision bar ──────────────────────────────────────────────────────────────
  protected readonly mode = signal<Mode | null>(null);
  protected readonly picked = signal<Set<string>>(new Set());
  protected readonly note = signal('');
  protected readonly decision = signal<Decision | null>(null);
  protected readonly toasts = inject(ToastService);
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
      this.edits.set({}); this.editing.set(null); this.active.set(null); this.tab.set('draft'); this.fieldFilter.set('all'); this.whyOpen.set(false);
    });
  });
  protected goTags(): void { document.getElementById('tg-h')?.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
  protected readonly canSend = computed(() => this.mode() === 'approve' || this.picked().size > 0 || this.note().trim().length >= 10);

  protected openMode(m: Mode): void { this.mode.set(this.mode() === m ? null : m); this.picked.set(new Set()); this.note.set(''); }
  protected togglePick(r: string): void { this.picked.update((s) => { const n = new Set(s); n.has(r) ? n.delete(r) : n.add(r); return n; }); }
  private stamp(): string { return new Date().toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }); }


  protected approve(): void {
    const next = this.nextSteps();
    this.decision.set({ kind: 'approved', reasons: [], note: '', at: this.stamp(), tags: [...this.tags()], next });
    this.mode.set(null);
    this.progress.decide(this.item()!.id, 'approved');
    this.toasts.success('Approved', next, { label: 'Undo', run: () => this.undoDecision() });
  }
  protected send(): void {
    const m = this.mode();
    if (!m || !this.canSend()) return;
    if (m === 'approve') { this.approve(); return; }
    this.decision.set({ kind: m, reasons: [...this.picked()], note: this.note().trim(), at: this.stamp(), tags: [...this.tags()], next: '' });
    this.progress.decide(this.item()!.id, m);
    this.mode.set(null);
    const to = this.item()?.returnTo ?? 'The submitter';
    if (m === 'reject') this.toasts.show('danger', { title: 'Rejected', message: `${to} has been told why.`, action: { label: 'Undo', run: () => this.undoDecision() }, ms: 6000 });
    else this.toasts.warning('Sent back for changes', `${to} has your reasons and will resubmit.`);
  }
  protected undoDecision(): void { const id = this.item()?.id; this.decision.set(null); if (id) this.progress.undo(id); }
}
