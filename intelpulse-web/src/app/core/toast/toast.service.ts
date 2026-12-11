import { Injectable, signal } from '@angular/core';
import { SectionKey, sectionByKey } from '../nav/sitemap';

/** success = something saved or sent · info = neutral news · warning = done, but check something · danger = failed · soon = screen not designed yet. */
export type ToastKind = 'success' | 'info' | 'warning' | 'danger' | 'soon';
export interface ToastAction { label: string; run: () => void }
export interface Toast { id: number; kind: ToastKind; title: string; message?: string; action?: ToastAction; ms: number }
export interface ToastInput { title: string; message?: string; action?: ToastAction; ms?: number }

/**
 * App-wide toasts (Design.md "Toast messages"). One host in the root component shows them bottom right
 * (bottom, full width on phones). Newest nearest the corner, at most 3; each closes itself after its time, paused while hovered or focused.
 */
@Injectable({ providedIn: 'root' })
export class ToastService {
  private static readonly MAX = 3;
  private seq = 0;
  readonly toasts = signal<Toast[]>([]);

  show(kind: ToastKind, t: ToastInput): number {
    const id = ++this.seq;
    // Errors and toasts with an action stay longer, so there is time to read and act.
    const ms = t.ms ?? (kind === 'danger' || t.action ? 8000 : 5000);
    this.toasts.update((list) => [{ id, kind, title: t.title, message: t.message, action: t.action, ms }, ...list.filter((x) => x.title !== t.title)].slice(0, ToastService.MAX));
    return id;
  }
  success(title: string, message?: string, action?: ToastAction): number { return this.show('success', { title, message, action }); }
  info(title: string, message?: string): number { return this.show('info', { title, message }); }
  warning(title: string, message?: string): number { return this.show('warning', { title, message }); }
  error(title: string, message?: string, action?: ToastAction): number { return this.show('danger', { title, message, action }); }
  /** A link to a screen from the UX pack that is planned but not designed yet. */
  soon(screen?: string, when?: string): number {
    return this.show('soon', { title: 'Coming soon', message: screen ? `${screen} is planned${when ? ' for ' + when : ''}. It opens here once it is designed.` : 'This screen opens here once it is designed.' });
  }
  /** Same, looked up from the UX-pack inventory: section key + screen number. */
  soonScreen(section: SectionKey, no: number): number {
    const s = sectionByKey(section)?.screens.find((x) => x.no === no);
    return this.soon(s?.name, s?.priority);
  }
  dismiss(id: number): void { this.toasts.update((list) => list.filter((t) => t.id !== id)); }
}
