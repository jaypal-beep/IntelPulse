import { ChangeDetectionStrategy, Component, ElementRef, computed, inject, input, signal } from '@angular/core';
import { ContextStore } from '../../core/context/context.store';
import { ALL_INDIA, GEO, SEASONS } from '../../core/context/geo';
import { SessionStore } from '../../core/session/session.store';
import { IconName, Icon } from '../../shared/components/icon.component';

type Key = 'season' | 'state' | 'district' | 'block';
interface Opt { value: string | null; label: string; note?: string; tag?: string }
interface Field { key: Key; icon: IconName; label: string; value: string | null; display: string; options: Opt[] }

/**
 * Context bar dropdowns (UX pack Step 3: geography is a global context): Season, State, District, Block.
 * Each applies at once. District and block lists follow the parent choice.
 */
@Component({
  selector: 'ip-context-pickers',
  imports: [Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(document:keydown.escape)': 'close()', '[class.stacked]': 'stacked()' },
  template: `
    @if (open()) { <div class="pk-backdrop" (click)="close()"></div> }
    @for (f of fields(); track f.key; let last = $last) {
      <div class="pk">
        <button class="dd" type="button" [class.open]="open() === f.key" (click)="toggle(f.key)"
                aria-haspopup="listbox" [attr.aria-expanded]="open() === f.key" [attr.aria-controls]="'pk-' + f.key"
                [attr.aria-label]="f.label + ': ' + f.display" [attr.title]="f.label">
          <ip-icon [name]="f.icon" />@if (stacked()) { <span class="lbl">{{ f.label }}</span> }<span class="v">{{ f.display }}</span><ip-icon name="chevron-down" class="chev" />
        </button>
        @if (open() === f.key) {
          <div class="pop" [class.pop--end]="last && !stacked()" [id]="'pk-' + f.key" role="listbox" [attr.aria-label]="f.label">
            <div class="pop-head">{{ f.label }}</div>
            <div class="pop-list">
              @for (o of f.options; track o.label) {
                @let on = o.value === f.value;
                <button type="button" role="option" class="opt" [class.on]="on" [attr.aria-selected]="on" (click)="pick(f.key, o.value)">
                  <span class="opt-main"><span>{{ o.label }}</span>@if (o.note) { <span class="opt-note">{{ o.note }}</span> }</span>
                  @if (o.tag) { <span class="tag">{{ o.tag }}</span> }
                  @if (on) { <ip-icon name="check" class="tick" /> }
                </button>
              }
            </div>
            @if (f.key !== 'season') { <div class="pop-foot"><ip-icon name="circle-alert" />Sample geography</div> }
          </div>
        }
      </div>
    }
  `,
  styles: `
    :host { display: inline-flex; align-items: center; gap: .5rem; flex: none; }
    /* Stacked: full-width rows inside a Filters panel (label left, value right). */
    :host(.stacked) { display: flex; flex-direction: column; align-items: stretch; gap: .375rem; }
    :host(.stacked) .dd { width: 100%; .lbl { font-size: .8125rem; font-weight: 400; color: var(--ip-grey-600); } .v { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; text-align: right; } }
    :host(.stacked) .pop { width: 100%; }
    .pk { position: relative; }
    /* Same box as a medium button / ip-select (Design.md §6.1.1, §6.2): 36px, 14px/500, radius 8px, 16px icons. */
    .dd { display: inline-flex; align-items: center; gap: .5rem; height: 2.25rem; padding: 0 .625rem 0 .75rem; border: 1px solid var(--ip-line); border-radius: .5rem;
      background: #fff; color: var(--ip-grey-900); font-size: .875rem; font-weight: 500; white-space: nowrap; cursor: pointer;
      transition: border-color .15s ease, box-shadow .15s ease, background-color .15s ease;
      > .ip-icon { --ip-icon-size: 1rem; color: var(--ip-grey-600); }
      .v { font-weight: 600; }
      .chev { --ip-icon-size: 1rem; margin-left: .125rem; color: var(--ip-grey-500); transition: transform .2s ease; }
      &:hover { border-color: var(--ip-primary-600); }
      &:focus-visible { outline: 0; border-color: var(--ip-primary-700); box-shadow: 0 0 0 .1875rem rgba(138, 204, 51, .35); }
      &.open { border-color: var(--ip-primary-700); box-shadow: 0 0 0 .1875rem rgba(138, 204, 51, .35); .chev { transform: rotate(180deg); } } }

    .pk-backdrop { position: fixed; inset: 0; z-index: 75; }
    .pop { position: absolute; left: 0; top: calc(100% + .5rem); z-index: 76; min-width: 100%; width: 16rem; background: #fff; border: 1px solid var(--ip-line);
      border-radius: .75rem; box-shadow: 0 12px 32px rgba(22,73,54,.14); padding: .375rem; white-space: normal; animation: pk-in .14s ease-out both; }
    @keyframes pk-in { from { opacity: 0; transform: translateY(-4px); } }
    @media (prefers-reduced-motion: reduce) { .pop { animation: none; } }
    .pop--end { left: auto; right: 0; }
    .pop-head { font-size: .75rem; font-weight: 500; color: var(--ip-grey-700); padding: .375rem .75rem .375rem; }
    .pop-list { max-height: 18rem; overflow-y: auto; display: flex; flex-direction: column; gap: 2px; }
    .pop-foot { display: flex; align-items: center; gap: .375rem; margin-top: .375rem; padding: .5rem .75rem .25rem; border-top: 1px solid var(--ip-line);
      font-size: .75rem; color: var(--ip-grey-600); --ip-icon-size: .875rem; }
    .opt { width: 100%; display: flex; align-items: center; gap: .625rem; min-height: 2.25rem; padding: .375rem .625rem; border: 0; border-radius: .5rem;
      background: transparent; color: var(--ip-grey-900); font-size: .875rem; text-align: left;
      &:hover { background: var(--ip-surface); }
      &:focus-visible { outline: 2px solid var(--ip-primary-600); outline-offset: -2px; }
      &.on { background: var(--ip-primary-50); font-weight: 500; } }
    .opt-main { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: .125rem; }
    .opt-note { font-size: .75rem; color: var(--ip-grey-600); font-weight: 400; }
    .tag { font-size: .6875rem; font-weight: 600; padding: .125rem .5rem; border-radius: 99px; background: var(--ip-primary-100); color: var(--ip-primary-800); }
    .tick { --ip-icon-size: 1.125rem; color: var(--ip-primary-700); }

    @media (max-width: 991.98px) {
      .pop, .pop--end { position: fixed; left: 1rem; right: 1rem; top: calc(var(--head-h, 4rem) + var(--ctx-h, 4rem) + .25rem); width: auto; min-width: 0; }
    }
  `,
})
export class ContextPickers {
  /** Full-width rows for a Filters panel instead of the top bar's inline dropdowns. */
  readonly stacked = input(false);
  protected readonly ctx = inject(ContextStore);
  private readonly session = inject(SessionStore);
  private readonly host = inject(ElementRef<HTMLElement>);
  protected readonly open = signal<Key | null>(null);

  /** National view for roles that work across states. */
  private readonly canSeeCountry = computed(() => ['master', 'leadership', 'admin'].includes(this.session.role()));

  protected readonly fields = computed<Field[]>(() => {
    const state = this.ctx.state();
    const district = this.ctx.district();
    const list: Field[] = [
      { key: 'season', icon: 'calendar', label: 'Season', value: this.ctx.season(), display: this.ctx.season(),
        options: SEASONS.map((s) => ({ value: s.label, label: s.label })) },
      { key: 'state', icon: 'map-pin', label: 'State', value: state, display: state,
        options: [...(this.canSeeCountry() ? [{ value: ALL_INDIA, label: ALL_INDIA }] : []), ...Object.keys(GEO).map((s) => ({ value: s, label: s }))] },
    ];
    if (state !== ALL_INDIA) {
      list.push({ key: 'district', icon: 'map-pin', label: 'District', value: district, display: district ?? 'All districts',
        options: [{ value: null, label: 'All districts' }, ...Object.keys(GEO[state] ?? {}).map((d) => ({ value: d, label: d }))] });
    }
    if (state !== ALL_INDIA && district) {
      list.push({ key: 'block', icon: 'map-pin', label: 'Block', value: this.ctx.block(), display: this.ctx.block() ?? 'All blocks',
        options: [{ value: null, label: 'All blocks' }, ...(GEO[state]?.[district] ?? []).map((b) => ({ value: b, label: b }))] });
    }
    return list;
  });

  protected toggle(key: Key): void {
    if (this.open() === key) return this.close();
    this.open.set(key);
    setTimeout(() => (this.host.nativeElement.querySelector('.pop [aria-selected="true"]') as HTMLElement | null)?.focus());
  }

  protected close(): void {
    const key = this.open();
    if (!key) return;
    this.open.set(null);
    setTimeout(() => (this.host.nativeElement.querySelector(`[aria-controls="pk-${key}"]`) as HTMLElement | null)?.focus());
  }

  protected pick(key: Key, value: string | null): void {
    const c = this.ctx;
    if (key === 'season' && value) c.setSeason(value);
    else if (key === 'state' && value && value !== c.state()) c.setArea(value, null, null);
    else if (key === 'district' && value !== c.district()) c.setArea(c.state(), value, null);
    else if (key === 'block') c.setArea(c.state(), c.district(), value);
    this.close();
  }
}
