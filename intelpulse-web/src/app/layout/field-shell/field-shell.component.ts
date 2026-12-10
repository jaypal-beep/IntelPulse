import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { Icon } from '../../shared/components/icon.component';

/** Mobile-first shell: Extension Officer home (screen 2, mobile variant) and field feedback (32). UX pack: bottom bar with 4 items + More. */
@Component({
  selector: 'ip-field-shell',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, Icon],
  template: `
    <div class="phone">
      <div class="screen"><router-outlet /></div>
      <nav class="tabs" aria-label="Field app">
        @for (t of tabs; track t.label) {
          <a [routerLink]="t.route" routerLinkActive="active" class="tab">
            <span class="pill"><ip-icon [name]="t.icon" /></span>
            <span>{{ t.label }}</span>
          </a>
        }
      </nav>
    </div>
    <a routerLink="/advisory" class="back d-none d-md-inline-flex"><ip-icon name="monitor" /> Desktop view</a>
  `,
  styles: `
    :host { display: flex; flex-direction: column; align-items: center; min-height: 100vh; background: var(--ip-dark-bg); }
    .phone { width: 100%; max-width: 26rem; min-height: 100vh; display: flex; flex-direction: column; background: var(--ip-surface); }
    .screen { flex: 1; }
    .tabs { position: sticky; bottom: 0; display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); height: 4.25rem; background: #fff; border-top: 1px solid var(--ip-line); }
    .tab { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; font-size: .75rem; color: var(--ip-grey-700); text-decoration: none; }
    .pill { display: grid; place-items: center; width: 3.5rem; height: 1.875rem; border-radius: 99px; font-size: 1.2rem; }
    .tab.active { color: var(--ip-grey-900); font-weight: 500; }
    .tab.active .pill { background: var(--ip-primary-500); }
    .back { position: fixed; top: 1rem; left: 1rem; align-items: center; gap: .5rem; color: #fff; text-decoration: none; font-size: .875rem; padding: .5rem .875rem; border-radius: .625rem; background: rgba(255,255,255,.1); }
    @media (min-width: 768px) { .phone { min-height: auto; margin: 2rem 0; border-radius: 1.5rem; overflow: hidden; box-shadow: 0 20px 60px rgba(0,0,0,.35); } }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FieldShell {
  protected readonly tabs = [
    { label: 'Today', icon: 'house', route: '/field/today' },
    { label: 'Finder', icon: 'sprout', route: '/registry/varieties' },
    { label: 'Feedback (3)', icon: 'camera', route: '/advisory' },
    { label: 'More', icon: 'menu', route: '/knowledge' },
  ];
}
