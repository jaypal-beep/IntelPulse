import { ChangeDetectionStrategy, Component, DestroyRef, afterNextRender, computed, effect, inject, signal } from '@angular/core';
import { ToastService } from '../../core/toast/toast.service';
import { toSignal } from '@angular/core/rxjs-interop';
import { filter, map } from 'rxjs';
import { NavigationEnd, Router, RouterLink, RouterOutlet } from '@angular/router';
import { NavItem, ROLES, Role } from '../../core/nav/nav.config';
import { ScreenDef, ScreenGroup, SectionKey, menuScreenFor, sectionByKey } from '../../core/nav/sitemap';
import { ContextStore } from '../../core/context/context.store';
import { SessionStore } from '../../core/session/session.store';
import { Icon } from '../../shared/components/icon.component';
import { ContextPickers } from './context-pickers.component';

@Component({
  selector: 'ip-shell',
  imports: [RouterOutlet, RouterLink, Icon, ContextPickers],
  templateUrl: './shell.component.html',
  styleUrl: './shell.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(document:keydown.escape)': 'menuOpen.set(false); navOpen.set(false)', '(document:fullscreenchange)': 'syncFullscreen()', '[class.is-collapsed]': 'collapsed()' },
})
export class Shell {
  private readonly router = inject(Router);
  protected readonly ctx = inject(ContextStore);
  protected readonly toasts = inject(ToastService);
  protected readonly session = inject(SessionStore);

  /** Publishes the top header's height as --ip-head-h, so sticky page parts (tab bars, side panes) sit right under it at any width. */
  private readonly destroyRef = inject(DestroyRef);
  private readonly trackHeadHeight = afterNextRender(() => {
    const head = document.querySelector<HTMLElement>('.app-head');
    if (!head) return;
    const set = () => document.documentElement.style.setProperty('--ip-head-h', `${head.offsetHeight}px`);
    const ro = new ResizeObserver(set);
    ro.observe(head);
    set();
    this.destroyRef.onDestroy(() => ro.disconnect());
  });
  protected readonly roles = ROLES;
  protected readonly lang = signal<'en' | 'hi'>('en');
  protected readonly navOpen = signal(false);
  protected readonly menuOpen = signal(false);
  /** Full-screen view for wall displays and meetings (header expand button). */
  protected readonly fullscreen = signal(!!document.fullscreenElement);
  protected readonly canFullscreen = document.fullscreenEnabled;
  protected syncFullscreen(): void { this.fullscreen.set(!!document.fullscreenElement); }
  protected toggleFullscreen(): void {
    // A browser can refuse (embedded frames, kiosk policies): stay as is, no error.
    const done = () => this.syncFullscreen();
    if (document.fullscreenElement) document.exitFullscreen().then(done, done);
    else document.documentElement.requestFullscreen?.().then(done, done);
  }
  /** Desktop: sidebar shows icons only. Kept for the browser. */
  protected readonly collapsed = signal(localStorage.getItem('ip.nav') === 'mini');

  protected toggleCollapsed(): void {
    this.collapsed.update((v) => !v);
    localStorage.setItem('ip.nav', this.collapsed() ? 'mini' : 'full');
  }
  private readonly url = toSignal(
    this.router.events.pipe(filter((e) => e instanceof NavigationEnd), map((e) => (e as NavigationEnd).urlAfterRedirects)),
    { initialValue: this.router.url },
  );

  /** Crop / season / geography do not filter account and system pages, so the context bar is hidden there. */
  private static readonly NO_CONTEXT = ['/admin', '/help', '/profile', '/settings'];
  /** List pages that carry crop, season and place inside their Filters panel instead. */
  private static readonly CONTEXT_IN_FILTERS = ['/registry/varieties', '/review/queue'];
  /** Variety profile (10) and Review detail (22). */
  private static readonly DETAIL_PAGES = ['/registry/varieties/', '/review/items/'];
  protected readonly showContext = computed(() => {
    const path = this.url().split(/[?#]/)[0];
    if (Shell.CONTEXT_IN_FILTERS.includes(path)) return false;
    // Detail pages are about one record, so the crop / season / place bar is not needed there.
    if (Shell.DETAIL_PAGES.some((p) => path.startsWith(p))) return false;
    return !Shell.NO_CONTEXT.some((p) => path === p || path.startsWith(p + '/'));
  });

  /** One active item: Home only on /home; otherwise the section that owns the URL. */
  protected isActive(item: NavItem): boolean {
    const url = this.url();
    if (item.label === 'Home') return url.startsWith('/home');
    return item.section ? url.startsWith('/' + item.section) : false;
  }

  /** Section whose screen list is open in the side menu (one at a time). Follows the page you are on. */
  protected readonly expanded = signal<SectionKey | null>(null);
  /** L2 groups that are open, as "section:group". The group holding the current page opens by itself. */
  protected readonly openGroups = signal<ReadonlySet<string>>(new Set());
  private readonly followUrl = effect(() => {
    const path = this.url().split(/[?#]/)[0];
    const key = path.split('/')[1] as SectionKey;
    const def = sectionByKey(key);
    if (!def) return;
    this.expanded.set(key);
    const on = menuScreenFor(key, path);
    const g = on && def.menu.find((gr) => gr.screens.includes(on));
    if (g) this.openGroups.update((set) => new Set(set).add(`${key}:${g.label}`));
  });

  protected screensOf(item: NavItem): ScreenDef[] {
    return item.section ? (sectionByKey(item.section)?.menu.flatMap((g) => g.screens) ?? []) : [];
  }
  /** Menu groups only: detail and flow-step screens open from their parent page, not from the menu. */
  protected groupsOf(item: NavItem): ScreenGroup[] {
    return item.section ? (sectionByKey(item.section)?.menu ?? []) : [];
  }
  protected isGroupOpen(item: NavItem, g: ScreenGroup): boolean {
    return this.openGroups().has(`${item.section}:${g.label}`);
  }
  protected groupHasActive(item: NavItem, g: ScreenGroup): boolean {
    return g.screens.some((s) => this.isScreenActive(item, s));
  }
  protected groupHasBuilt(g: ScreenGroup): boolean {
    return g.screens.some((s) => !!s.route);
  }
  protected toggleGroup(item: NavItem, g: ScreenGroup): void {
    const id = `${item.section}:${g.label}`;
    this.openGroups.update((set) => {
      const next = new Set(set);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  }
  protected groupId(item: NavItem, g: ScreenGroup): string {
    return `grp-${item.section}-${g.label.toLowerCase().replace(/[^a-z]+/g, '-')}`;
  }
  /** Active on its own page and on any page opened from it (Varieties list stays lit on a variety profile). */
  protected isScreenActive(item: NavItem, s: ScreenDef): boolean {
    return !!item.section && menuScreenFor(item.section, this.url().split(/[?#]/)[0]) === s;
  }
  protected toggleSection(key: SectionKey, ev: Event): void {
    ev.preventDefault();
    ev.stopPropagation();
    this.expanded.update((k) => (k === key ? null : key));
  }

  /** Home in the menu goes to the active role's own home. */
  protected homeRoute(): string {
    return this.session.roleDef().home;
  }

  protected switchRole(role: Role): void {
    this.session.role.set(role);
    this.menuOpen.set(false);
    this.router.navigateByUrl(this.session.roleDef().home);
  }

  /** Prototype sign-out: leaves the secure zone for the public home page. (Keycloak logout replaces this later.) */
  protected signOut(): void {
    this.menuOpen.set(false);
    this.router.navigateByUrl('/').then(() => this.toasts.success('Signed out', 'You have left the officer console.'));
  }
}
