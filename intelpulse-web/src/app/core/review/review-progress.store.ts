import { Injectable, computed, signal } from '@angular/core';

export type DecisionKind = 'approved' | 'changes' | 'reject';

/**
 * Decisions made in this session. The queue drops decided items and counts them as "done today";
 * Review detail uses it to offer the next item. Mock only: the build phase reads this from the review API.
 */
@Injectable({ providedIn: 'root' })
export class ReviewProgress {
  private readonly done = signal(new Map<string, DecisionKind>());
  readonly decided = this.done.asReadonly();
  readonly count = computed(() => this.done().size);
  decide(id: string, kind: DecisionKind): void { this.done.update((m) => new Map(m).set(id, kind)); }
  undo(id: string): void { this.done.update((m) => { const n = new Map(m); n.delete(id); return n; }); }
}
