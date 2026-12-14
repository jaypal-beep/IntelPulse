import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter, map } from 'rxjs';
import { Icon } from '../../shared/components/icon.component';
import { ToastService } from '../../core/toast/toast.service';
import { reducedMotion } from '../../shared/motion';
import { PUBLIC_SCREENS } from '../../features/public/public-screens';
import { A11yService } from './a11y.service';
import { A11yPanel } from './a11y-panel.component';

/**
 * Public zone layout (UX pack screens 61–66): GIGW strip, public header, footer. No side menu, no context bar.
 * On the landing page the header sits transparent over the hero and turns white once the page scrolls.
 */
@Component({
  selector: 'ip-public-shell',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, Icon, A11yPanel],
  templateUrl: './public-shell.component.html',
  styleUrl: './public-shell.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PublicShell {
  private readonly router = inject(Router);
  protected readonly toasts = inject(ToastService);

  protected readonly onLanding = toSignal(
    this.router.events.pipe(filter((e) => e instanceof NavigationEnd), map(() => this.router.url.split(/[?#]/)[0] === '/')),
    { initialValue: this.router.url.split(/[?#]/)[0] === '/' },
  );
  protected readonly scrolled = signal(false);
  /** Show the floating back-to-top button once the reader is past the first screen. */
  protected readonly showTop = signal(false);
  protected readonly menuOpen = signal(false);
  protected readonly lang = signal<'en' | 'hi'>('en');
  /** GIGW text size and display options live in one service, shared by the strip and the Accessibility drawer. */
  protected readonly a11y = inject(A11yService);
  protected readonly textSize = this.a11y.textSize;
  protected readonly a11yOpen = signal(false);
  protected readonly year = new Date().getFullYear();

  /** Header menu: `route` opens a page, otherwise the item scrolls to a landing section. */
  protected readonly nav: { id: string; label: string; route?: string }[] = [
    { id: 'home', label: 'Home', route: '/' },
    { id: 'about', label: 'About' },
    { id: 'how', label: 'How it works' },
    { id: 'varieties', label: 'Varieties', route: '/varieties' },
  ];

  constructor() {
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => { this.scrolled.set(window.scrollY > 24); this.showTop.set(window.scrollY > window.innerHeight * .8); });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    inject(DestroyRef).onDestroy(() => {
      window.removeEventListener('scroll', onScroll);
    });
  }

  protected setTextSize(s: 0 | 1 | 2): void { this.a11y.setTextSize(s); }

  protected closeA11y(): void {
    this.a11yOpen.set(false);
    document.querySelector<HTMLElement>('.pa11y')?.focus();
  }

  /** In-page links: smooth scroll (instant under reduced motion), then move focus for keyboard and screen-reader users. */
  protected go(ev: Event, id: string): void {
    ev.preventDefault();
    this.menuOpen.set(false);
    const el = document.getElementById(id);
    if (!el) { void this.router.navigate(['/'], { fragment: id }); return; }
    el.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'start' });
    el.setAttribute('tabindex', '-1');
    el.focus({ preventScroll: true });
  }

  protected toTop(): void {
    window.scrollTo({ top: 0, behavior: reducedMotion() ? 'auto' : 'smooth' });
    document.getElementById('main')?.focus({ preventScroll: true });
  }

  protected soon(no: number): void {
    this.menuOpen.set(false);
    const s = PUBLIC_SCREENS[no];
    this.toasts.soon(s?.name, s?.when);
  }

  protected setLang(l: 'en' | 'hi'): void {
    this.lang.set(l);
    if (l === 'hi') this.toasts.info('हिंदी जल्द आ रही है', 'Hindi pages come with the Bhashini integration. The page stays in English for now.');
  }
}
