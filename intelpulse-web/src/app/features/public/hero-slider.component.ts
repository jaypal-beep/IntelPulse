import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, input, output, signal } from '@angular/core';
import { Icon } from '../../shared/components/icon.component';
import { reducedMotion } from '../../shared/motion';

export interface HeroSlide { img: string; alt: string; eyebrow: string; title: string; text: string }
/** A call to action under every slide; the first `primary` one is lime, the rest are light outline buttons. */
export interface HeroAction { label: string; primary?: boolean }

/**
 * Hero banner slider (WCAG 2.2.2 Pause, Stop, Hide):
 * - crossfade + slow zoom, a new slide every 7 s;
 * - visible pause/play button; also pauses on hover, keyboard focus and when the tab is hidden;
 * - no autoplay, zoom or parallax under reduced motion;
 * - swipe on touch, arrow keys, numbered progress bars that double as slide buttons.
 * The progress bar's own CSS animation drives the timer, so pausing is just pausing that animation.
 */
@Component({
  selector: 'ip-hero-slider',
  imports: [Icon],
  templateUrl: './hero-slider.component.html',
  styleUrl: './hero-slider.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(mouseenter)': 'hover.set(true)', '(mouseleave)': 'hover.set(false)',
    '(focusin)': 'focused.set(true)', '(focusout)': 'onFocusOut($event)',
    '(keydown.arrowleft)': 'prev()', '(keydown.arrowright)': 'next()',
    '(pointerdown)': 'onDown($event)', '(pointerup)': 'onUp($event)',
  },
})
export class HeroSlider {
  readonly slides = input.required<HeroSlide[]>();
  readonly actions = input<HeroAction[]>([]);
  /** Index of the action the reader chose. */
  readonly action = output<number>();
  readonly explore = output<void>();

  protected readonly i = signal(0);
  protected readonly reduce = reducedMotion();
  protected readonly userPaused = signal(this.reduce);
  protected readonly hover = signal(false);
  protected readonly focused = signal(false);
  private readonly hidden = signal(document.hidden);
  /** Auto-advance stops for any of these; only the button is the user's own choice. */
  protected readonly paused = computed(() => this.userPaused() || this.hover() || this.focused() || this.hidden());
  protected readonly pad = (n: number) => String(n).padStart(2, '0');

  constructor() {
    const vis = () => this.hidden.set(document.hidden);
    document.addEventListener('visibilitychange', vis);
    inject(DestroyRef).onDestroy(() => document.removeEventListener('visibilitychange', vis));
  }

  protected go(k: number): void { const n = this.slides().length; this.i.set((k + n) % n); }
  protected next(): void { this.go(this.i() + 1); }
  protected prev(): void { this.go(this.i() - 1); }
  protected togglePause(): void { this.userPaused.update((p) => !p); }

  protected onFocusOut(e: FocusEvent): void {
    const host = e.currentTarget as HTMLElement;
    if (!host.contains(e.relatedTarget as Node)) this.focused.set(false);
  }
  /** Mouse clicks on controls also land here; only real swipes (touch / pen, > 48 px sideways) change slides. */
  private x0: number | null = null;
  protected onDown(e: PointerEvent): void { this.x0 = e.pointerType === 'mouse' ? null : e.clientX; }
  protected onUp(e: PointerEvent): void {
    if (this.x0 === null) return;
    const dx = e.clientX - this.x0;
    this.x0 = null;
    if (Math.abs(dx) > 48) { if (dx < 0) this.next(); else this.prev(); }
  }
}
