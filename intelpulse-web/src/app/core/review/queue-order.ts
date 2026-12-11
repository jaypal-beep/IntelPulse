import { QueueItem, ReviewQueue } from '../models/review.model';

/** AI confidence bands used by the queue and its filters. */
export const LOW = 70;
export const HIGH = 85;
const DAY = 86_400_000;

export type ConfKey = 'low' | 'medium' | 'high' | 'none';
export type Flag = 'overdue' | 'today' | 'soon' | 'low';
export interface QueueRow extends QueueItem { daysLeft: number; flag: Flag | null; conf: ConfKey; rank: number }

/**
 * The reviewer's own queue in priority order (Journey 3, stage 1): overdue, then due within 2 days, then low AI confidence,
 * then by days left. Items from the reviewer's own institution are left out (separation of duties).
 * Shared by Review queue (21) and Review detail (22) so "Next item" follows the same order as the list.
 */
export function queueRows(q: ReviewQueue): QueueRow[] {
  const today = Date.parse(q.today);
  return q.items.filter((i) => i.org !== q.reviewer.org).map((i) => {
    const daysLeft = Math.round((Date.parse(i.due) - today) / DAY);
    const conf: ConfKey = i.confidence === null ? 'none' : i.confidence < LOW ? 'low' : i.confidence < HIGH ? 'medium' : 'high';
    const flag: Flag | null = daysLeft < 0 ? 'overdue' : daysLeft === 0 ? 'today' : daysLeft <= 2 ? 'soon' : conf === 'low' ? 'low' : null;
    const rank = (daysLeft < 0 ? 0 : daysLeft <= 2 ? 1000 : conf === 'low' ? 2000 : 3000) + daysLeft * 10 + (i.confidence ?? 100) / 100;
    return { ...i, daysLeft, conf, flag, rank };
  });
}
export const byPriority = (a: QueueRow, b: QueueRow): number => a.rank - b.rank;
