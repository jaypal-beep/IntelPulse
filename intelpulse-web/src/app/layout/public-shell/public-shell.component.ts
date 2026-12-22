import { afterNextRender, ChangeDetectionStrategy, Component, DestroyRef, inject, Injector, signal } from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterOutlet } from '@angular/router';
import { Icon } from '../../shared/components/icon.component';
import { ToastService } from '../../core/toast/toast.service';
import { reducedMotion } from '../../shared/motion';
import { PUBLIC_SCREENS } from '../../features/public/public-screens';
import { PUBLIC_MENU, PublicMenuGroup, PublicMenuLink } from './public-menu';
import { A11yService } from './a11y.service';
import { A11yPanel } from './a11y-panel.component';

/**
 * Public zone layout (UX pack screens 61–66): GIGW strip, public header, footer. No side menu, no context bar.
 * The header is white on every page, the landing page included.
 */
@Component({
  selector: 'ip-public-shell',
  imports: [RouterOutlet, RouterLink, Icon, A11yPanel],
  templateUrl: './public-shell.component.html',
  styleUrl: './public-shell.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PublicShell {
  private readonly router = inject(Router);
  private readonly injector = inject(Injector);
  protected readonly toasts = inject(ToastService);

  protected readonly scrolled = signal(false);
  /** Show the floating back-to-top button once the reader is past the first screen. */
  protected readonly showTop = signal(false);
  protected readonly menuOpen = signal(false);
  protected readonly lang = signal<'en' | 'hi'>('en');
  /** Header search: a bar under the header that sends the query to the variety catalogue. */
  protected readonly searchOpen = signal(false);
  /** GIGW text size and display options live in one service, shared by the strip and the Accessibility drawer. */
  protected readonly a11y = inject(A11yService);
  protected readonly textSize = this.a11y.textSize;
  protected readonly a11yOpen = signal(false);
  protected readonly year = new Date().getFullYear();
  /** Footer quick links (content brief): each scrolls to its home page section. */
  protected readonly footLinks = [
    { id: 'about-us', label: 'About Us' }, { id: 'registry', label: 'Digital Registry' }, { id: 'knowledge', label: 'Knowledge Hub' },
    { id: 'insights', label: 'Data & Insights' }, { id: 'resources', label: 'Resources' }, { id: 'contact', label: 'Contact Us' },
  ];

  /** Main menu and submenus (see public-menu.ts). Only one submenu is open at a time. */
  protected readonly menu = PUBLIC_MENU;
  protected readonly openMenu = signal<string | null>(null);
  /** Phone menu: which group is expanded. */
  protected readonly mOpen = signal<string | null>(null);
  private readonly url = signal(this.router.url);
  private closeTimer = 0;
  private hoverOpened = false;
  private readonly canHover = typeof matchMedia !== 'undefined' && matchMedia('(hover: hover) and (pointer: fine)').matches;

  constructor() {
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => { this.scrolled.set(window.scrollY > 24); this.showTop.set(window.scrollY > window.innerHeight * .8); });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    // A click anywhere outside the open submenu closes it
    const onDocClick = (e: MouseEvent) => { if (!(e.target as Element).closest?.('.pnav-item')) this.openMenu.set(null); };
    document.addEventListener('click', onDocClick);
    const sub = this.router.events.subscribe((e) => {
      if (e instanceof NavigationEnd) { this.url.set(e.urlAfterRedirects); this.openMenu.set(null); this.menuOpen.set(false); }
    });
    inject(DestroyRef).onDestroy(() => {
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('click', onDocClick);
      sub.unsubscribe();
    });
  }

  /** The menu whose pages are open now: Home on the landing page, Registry Library on the catalogue and profiles. */
  protected isCurrent(g: PublicMenuGroup): boolean {
    const path = this.url().split(/[?#]/)[0];
    return (g.match ?? []).some((m) => (m === '/' ? path === '/' : path === m || path.startsWith(m + '/')));
  }

  // Desktop submenus open on hover (mouse) and on click or Enter (keyboard, touch)
  protected hoverOpen(id: string): void {
    if (!this.canHover) return;
    clearTimeout(this.closeTimer);
    if (this.openMenu() !== id) { this.openMenu.set(id); this.hoverOpened = true; this.fitCard(id); }
  }
  /** Keep the submenu card inside the page: nudge it sideways when it would run past either edge. */
  private fitCard(id: string): void {
    afterNextRender(() => {
      const el = document.getElementById('pdd-' + id);
      if (!el) return;
      el.style.setProperty('--pdd-dx', '0px');
      const r = el.getBoundingClientRect(), pad = 16, w = document.documentElement.clientWidth;
      const dx = r.left < pad ? pad - r.left : r.right > w - pad ? w - pad - r.right : 0;
      el.style.setProperty('--pdd-dx', dx + 'px');
    }, { injector: this.injector });
  }
  protected hoverClose(): void {
    if (!this.canHover) return;
    clearTimeout(this.closeTimer);
    this.closeTimer = window.setTimeout(() => this.openMenu.set(null), 160);
  }
  protected toggleMenu(id: string): void {
    // A click right after the hover opened it should not close it again
    if (this.hoverOpened && this.openMenu() === id) { this.hoverOpened = false; return; }
    this.hoverOpened = false;
    this.openMenu.set(this.openMenu() === id ? null : id);
    this.fitCard(id);
  }
  protected closeMenu(ev?: Event): void {
    const id = this.openMenu();
    this.openMenu.set(null);
    if (ev && id) document.querySelector<HTMLElement>(`#pnav-${id}`)?.focus();
  }

  protected linkHref(l: PublicMenuLink): string { return l.route ?? (l.anchor ? '/#' + l.anchor : '#'); }

  /** Follow a submenu link: open its page, scroll to its landing section, or say it is coming. */
  protected pick(ev: Event, l: PublicMenuLink): void {
    ev.preventDefault();
    this.openMenu.set(null);
    this.menuOpen.set(false);
    if (l.route) { void this.router.navigateByUrl(l.route); return; }
    if (l.anchor) { this.go(ev, l.anchor); return; }
    this.toasts.soon(l.label);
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

  protected toggleSearch(): void {
    const open = !this.searchOpen();
    this.searchOpen.set(open);
    this.menuOpen.set(false);
    if (open) setTimeout(() => document.querySelector<HTMLInputElement>('#psearch input')?.focus());
  }

  protected search(e: Event, q: string): void {
    e.preventDefault();
    const query = q.trim();
    this.searchOpen.set(false);
    void this.router.navigate(['/varieties'], { queryParams: { q: query || null } });
  }

  protected setLang(l: 'en' | 'hi'): void {
    this.lang.set(l);
    if (l === 'hi') this.toasts.info('हिंदी जल्द आ रही है', 'Hindi pages come with the Bhashini integration. The page stays in English for now.');
  }
}
