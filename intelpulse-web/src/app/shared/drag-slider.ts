import { DestroyRef, Directive, ElementRef, afterNextRender, inject, signal } from '@angular/core';
import { reducedMotion } from './motion';

/**
 * Horizontal card slider on a scrolling list (`<ol ipSlider #s="slider">`).
 * - Native scroll with CSS snap does touch swipe, trackpad and keyboard focus.
 * - Mouse drag scrolls it too, then settles on the nearest card. A drag of 5px or more swallows the click that ends it,
 *   so dragging over a card does not open it.
 * - `progress()` (0–1) and `step(±1)` drive a progress bar and arrow buttons; `dragging()` lets CSS turn snap off.
 * Card width is taken from the first child, the gap from the list's column-gap.
 */
@Directive({
  selector: '[ipSlider]',
  exportAs: 'slider',
  host: { '[class.dragging]': 'dragging()', '(scroll)': 'measure()', '(pointerdown)': 'down($event)' },
})
export class DragSlider {
  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  readonly progress = signal(0);
  readonly dragging = signal(false);
  private moved = false;

  constructor() {
    const swallow = (e: Event) => { if (this.moved) { e.preventDefault(); e.stopPropagation(); } };
    this.el.addEventListener('click', swallow, true);
    const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(() => this.measure()) : null;
    afterNextRender(() => { this.measure(); ro?.observe(this.el); });
    inject(DestroyRef).onDestroy(() => { this.el.removeEventListener('click', swallow, true); ro?.disconnect(); });
  }

  private stepSize(): number {
    const card = this.el.firstElementChild as HTMLElement | null;
    return card ? card.getBoundingClientRect().width + (parseFloat(getComputedStyle(this.el).columnGap) || 0) : this.el.clientWidth;
  }

  measure(): void {
    const max = this.el.scrollWidth - this.el.clientWidth;
    this.progress.set(max > 1 ? this.el.scrollLeft / max : 1);
  }

  step(dir: number): void {
    this.el.scrollBy({ left: dir * this.stepSize(), behavior: reducedMotion() ? 'auto' : 'smooth' });
  }

  down(e: PointerEvent): void {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    const t = this.el, startX = e.clientX, startLeft = t.scrollLeft;
    this.moved = false;
    const move = (ev: PointerEvent) => {
      const dx = ev.clientX - startX;
      if (!this.moved && Math.abs(dx) < 5) return;
      if (!this.moved) { this.moved = true; this.dragging.set(true); }
      t.scrollLeft = startLeft - dx;
    };
    const up = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
      if (!this.moved) return;
      const s = this.stepSize();
      this.dragging.set(false);
      t.scrollTo({ left: Math.round(t.scrollLeft / s) * s, behavior: reducedMotion() ? 'auto' : 'smooth' });
      setTimeout(() => (this.moved = false));
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
  }
}
