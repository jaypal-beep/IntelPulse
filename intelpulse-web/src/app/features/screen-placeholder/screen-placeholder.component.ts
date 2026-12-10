import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SectionKey, sectionByKey, screenRoute } from '../../core/nav/sitemap';
import { SessionStore } from '../../core/session/session.store';
import { Icon } from '../../shared/components/icon.component';

const MILESTONE = { P1: 'Alpha · M-3', P2: 'Beta · M-4', P3: 'Beta · M-4' } as const;

/**
 * Planned screen: every screen in the UX pack inventory has a page, so the whole IA can be walked
 * from the side menu. Shows what the screen is, its priority and milestone, and its neighbours.
 */
@Component({
  selector: 'ip-screen-placeholder',
  imports: [RouterLink, Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="page">
      @if (!session.can(section())) {
        <section class="ip-card text-center mx-auto mt-4" style="max-width: 34rem">
          <div class="lock mx-auto mb-3"><ip-icon name="lock-keyhole" /></div>
          <h1 class="h2">{{ def()?.label }} isn't part of the {{ session.roleDef().label }} role</h1>
          <p class="text-muted-strong mt-2">Ask your Platform Admin for access, or switch role from the profile menu.</p>
          <a [routerLink]="session.roleDef().home" class="btn btn-primary">Go to my home</a>
        </section>
      } @else if (screen(); as s) {
        <header class="ip-page-head">
          <div class="ip-page-head__main">
            <nav aria-label="Breadcrumb" class="ip-page-head__eyebrow">
              <a [routerLink]="session.roleDef().home">Home</a><span class="sep" aria-hidden="true">/</span>
              <a [routerLink]="'/' + section()">{{ def()?.label }}</a><span class="sep" aria-hidden="true">/</span>
              <span aria-current="page">Screen {{ s.no }}</span>
            </nav>
            <h1 class="ip-page-head__title">{{ s.name }}</h1>
            <p class="ip-page-head__sub">Planned screen from the UX pack inventory (Step 3). Design starts in a later batch.</p>
          </div>
          <div class="ip-page-head__actions">
            <a class="btn btn-outline-brand" [routerLink]="'/' + section()"><ip-icon name="layers" />All {{ def()?.label }} screens</a>
          </div>
        </header>

        <section class="ip-card plan mt-4">
          <div class="facts">
            <div><span class="k">Screen</span><span class="v mono">{{ s.no }}</span></div>
            <div><span class="k">Section</span><span class="v">{{ def()?.label }}</span></div>
            <div><span class="k">Priority</span><span class="v"><span class="prio prio--{{ s.priority }}">{{ s.priority }}</span></span></div>
            <div><span class="k">Milestone</span><span class="v">{{ milestone() }}</span></div>
            <div><span class="k">Proposal modules</span><span class="v">{{ def()?.modules }}</span></div>
            <div><span class="k">Status</span><span class="v"><span class="ip-chip ip-chip--neutral"><ip-icon name="pencil" />Not designed yet</span></span></div>
          </div>
          @if (s.note) { <p class="note"><ip-icon name="circle-alert" />{{ s.note }}</p> }
        </section>

        <nav class="pager mt-3" aria-label="Other screens in this section">
          @if (prev(); as p) {
            <a [routerLink]="link(p)" class="ip-card step"><span class="k"><ip-icon name="chevron-right" class="flip" />Previous · {{ p.no }}</span><span class="v">{{ p.name }}</span></a>
          } @else { <span></span> }
          @if (next(); as n) {
            <a [routerLink]="link(n)" class="ip-card step text-end"><span class="k justify-content-end">Next · {{ n.no }}<ip-icon name="chevron-right" /></span><span class="v">{{ n.name }}</span></a>
          }
        </nav>
      } @else {
        <section class="ip-card text-center mx-auto mt-4" style="max-width: 34rem">
          <h1 class="h2">Screen not found</h1>
          <p class="text-muted-strong mt-2">This number isn't in the {{ def()?.label }} section of the UX pack.</p>
          <a [routerLink]="'/' + section()" class="btn btn-primary">Back to {{ def()?.label }}</a>
        </section>
      }
    </div>
  `,
  styles: `
    .page { padding: var(--ip-gutter) var(--ip-gutter) 2rem; }
    .plan { padding: 1.5rem; }
    .facts { display: grid; grid-template-columns: repeat(auto-fill, minmax(11rem, 1fr)); gap: 1.25rem; }
    .facts > div { display: flex; flex-direction: column; gap: .25rem; }
    .k { display: inline-flex; align-items: center; gap: .25rem; font-size: .75rem; color: var(--ip-grey-600); }
    .v { font-size: .9375rem; font-weight: 500; }
    .mono { font-family: "Roboto Mono", monospace; }
    .note { display: flex; align-items: center; gap: .5rem; margin: 1.25rem 0 0; padding: .75rem 1rem; border-radius: .625rem; background: var(--ip-caution-tint); color: var(--ip-caution-text); font-size: .875rem; }
    .prio { font-size: .75rem; font-weight: 700; border-radius: .375rem; padding: .15rem .5rem; }
    .prio--P1 { background: var(--ip-primary-100); color: var(--ip-primary-800); }
    .prio--P2 { background: var(--ip-info-tint); color: var(--ip-info-text); }
    .prio--P3 { background: var(--ip-neutral-tint); color: var(--ip-neutral-text); }
    .pager { display: grid; grid-template-columns: 1fr 1fr; gap: var(--ip-gutter); }
    .step { display: flex; flex-direction: column; gap: .25rem; padding: 1rem 1.25rem; color: var(--ip-grey-900); text-decoration: none; transition: border-color .15s;
      &:hover { border-color: var(--ip-primary-700); color: var(--ip-grey-900); } }
    .flip { transform: scaleX(-1); }
    .lock { width: 4rem; height: 4rem; border-radius: 1rem; display: grid; place-items: center; --ip-icon-size: 1.75rem; background: var(--ip-warning-tint); color: var(--ip-warning-text); }
  `,
})
export class ScreenPlaceholder {
  protected readonly session = inject(SessionStore);
  /** From route data. */
  readonly section = input.required<SectionKey>();
  /** From the :no route parameter. */
  readonly no = input.required<string>();

  protected readonly def = computed(() => sectionByKey(this.section()));
  private readonly index = computed(() => this.def()?.screens.findIndex((s) => s.no === Number(this.no())) ?? -1);
  protected readonly screen = computed(() => this.def()?.screens[this.index()]);
  protected readonly prev = computed(() => this.def()?.screens[this.index() - 1]);
  protected readonly next = computed(() => this.def()?.screens[this.index() + 1]);
  protected readonly milestone = computed(() => MILESTONE[this.screen()?.priority ?? 'P3']);

  protected link(s: { no: number; route?: string; name: string; priority: 'P1' | 'P2' | 'P3' }): string {
    return screenRoute(this.section(), s);
  }
}
