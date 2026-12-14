import { DestroyRef, Directive, ElementRef, afterNextRender, inject, input } from '@angular/core';

/** True when the user asked the OS for less motion. Every animation on the public pages checks this. */
export const reducedMotion = (): boolean => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Fade-and-rise when the element first scrolls into view (once, time-based, ease-out).
 * Value = stagger delay in ms. Does nothing under reduced motion, so content is simply there.
 */
@Directive({ selector: '[ipReveal]' })
export class Reveal {
  readonly delay = input<number | string>('', { alias: 'ipReveal' });
  constructor() {
    const el = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const destroy = inject(DestroyRef);
    afterNextRender(() => {
      if (reducedMotion() || typeof IntersectionObserver === 'undefined') return;
      el.classList.add('rv');
      el.style.setProperty('--rv-d', (Number(this.delay()) || 0) + 'ms');
      const io = new IntersectionObserver(([e]) => {
        if (e.isIntersecting) { el.classList.add('rv-in'); io.disconnect(); }
      }, { rootMargin: '0px 0px -8% 0px', threshold: .05 });
      io.observe(el);
      destroy.onDestroy(() => io.disconnect());
    });
  }
}

/** Counts a number up from 0 when it scrolls into view (1.6 s, ease-out). Shows the final value at once under reduced motion. */
@Directive({ selector: '[ipCountUp]' })
export class CountUp {
  readonly value = input.required<number>({ alias: 'ipCountUp' });
  readonly suffix = input('');
  constructor() {
    const el = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const destroy = inject(DestroyRef);
    const fmt = (n: number) => Math.round(n).toLocaleString('en-IN') + this.suffix();
    afterNextRender(() => {
      const end = this.value();
      el.setAttribute('aria-label', fmt(end));
      if (reducedMotion() || typeof IntersectionObserver === 'undefined') { el.textContent = fmt(end); return; }
      el.textContent = fmt(0);
      let raf = 0;
      const io = new IntersectionObserver(([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        const t0 = performance.now();
        const tick = (t: number) => {
          const p = Math.min(1, (t - t0) / 1600);
          el.textContent = fmt(end * (1 - Math.pow(1 - p, 3)));
          if (p < 1) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      }, { threshold: .4 });
      io.observe(el);
      destroy.onDestroy(() => { io.disconnect(); cancelAnimationFrame(raf); });
    });
  }
}
