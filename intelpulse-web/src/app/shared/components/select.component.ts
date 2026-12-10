import { ChangeDetectionStrategy, Component, ElementRef, computed, inject, input, model, signal } from '@angular/core';
import { Icon } from './icon.component';

export interface SelectOption<T extends string = string> { value: T; label: string; }

/**
 * Themed single-select dropdown (Design.md §6.2 "Select"). Replaces the native <select> where the menu should match the theme.
 * Keyboard: Enter / Space / ArrowDown opens; arrows move; Enter picks; Esc or Tab closes. Click outside closes.
 * Usage: <ip-select label="Sort by" [options]="opts" [(value)]="sort" />
 */
@Component({
  selector: 'ip-select',
  imports: [Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'ip-select', '(document:click)': 'onDocClick($event)', '[class.ip-select--sm]': "size() === 'sm'" },
  template: `
    @if (label()) { <span class="ip-select__label" [id]="id + '-label'">{{ label() }}</span> }
    <button type="button" class="ip-select__btn" [class.open]="open()" aria-haspopup="listbox" [attr.aria-expanded]="open()"
            [attr.aria-labelledby]="(label() ? id + '-label ' : '') + id + '-value'" (click)="toggle()" (keydown)="onKey($event)">
      <span class="ip-select__value" [id]="id + '-value'">{{ current()?.label ?? placeholder() }}</span>
      <ip-icon name="chevron-down" class="ip-select__chev" />
    </button>
    @if (open()) {
      <ul class="ip-select__menu" role="listbox" [attr.aria-labelledby]="label() ? id + '-label' : null" [attr.aria-activedescendant]="id + '-opt-' + active()" tabindex="-1">
        @for (o of options(); track o.value; let i = $index) {
          <li role="option" [id]="id + '-opt-' + i" [attr.aria-selected]="o.value === value()" [class.active]="i === active()"
              (click)="pick(o.value)" (mouseenter)="active.set(i)">
            <span>{{ o.label }}</span>
            @if (o.value === value()) { <ip-icon name="check" /> }
          </li>
        }
      </ul>
    }
  `,
  styles: `
    :host { position: relative; display: inline-flex; align-items: center; gap: .5rem; }
    .ip-select__label { font-size: .8125rem; color: var(--ip-grey-600); white-space: nowrap; }
    .ip-select__btn { display: inline-flex; align-items: center; justify-content: space-between; gap: .5rem; min-width: 8.5rem; height: 2.5rem; padding: 0 .625rem 0 .875rem;
      border: 1px solid var(--ip-line); border-radius: .625rem; background: #fff; font-size: .875rem; font-weight: 500; color: var(--ip-grey-900); cursor: pointer;
      transition: border-color .15s, box-shadow .15s; }
    :host(.ip-select--sm) .ip-select__btn { height: 2rem; border-radius: .5rem; font-size: .8125rem; min-width: 7.5rem; }
    .ip-select__btn:hover { border-color: var(--ip-primary-600); }
    .ip-select__btn:focus-visible, .ip-select__btn.open { outline: 0; border-color: var(--ip-primary-700); box-shadow: 0 0 0 .1875rem rgba(138, 204, 51, .35); }
    .ip-select__value { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .ip-select__chev { flex: none; --ip-icon-size: 1rem; color: var(--ip-grey-500); transition: transform .2s; }
    .open .ip-select__chev { transform: rotate(180deg); }
    .ip-select__menu { position: absolute; z-index: 60; top: calc(100% + .375rem); right: 0; min-width: 100%; max-height: 18rem; overflow-y: auto;
      margin: 0; padding: .375rem; list-style: none; background: #fff; border: 1px solid var(--ip-line); border-radius: .75rem;
      box-shadow: 0 12px 32px rgba(22, 73, 54, .14); animation: ip-select-in .14s ease-out both; }
    .ip-select__menu li { display: flex; align-items: center; justify-content: space-between; gap: 1rem; min-height: 2.25rem; padding: 0 .625rem; border-radius: .5rem;
      font-size: .875rem; color: var(--ip-grey-800); white-space: nowrap; cursor: pointer; }
    .ip-select__menu li.active { background: var(--ip-primary-50); color: var(--ip-grey-900); }
    .ip-select__menu li[aria-selected='true'] { font-weight: 600; color: var(--ip-primary-800); }
    .ip-select__menu li ip-icon { --ip-icon-size: 1rem; color: var(--ip-primary-700); }
    @keyframes ip-select-in { from { opacity: 0; transform: translateY(-4px); } }
    @media (prefers-reduced-motion: reduce) { .ip-select__menu { animation: none; } .ip-select__chev { transition: none; } }
  `,
})
export class Select<T extends string = string> {
  private static seq = 0;
  protected readonly id = `ip-select-${++Select.seq}`;
  private readonly host = inject(ElementRef<HTMLElement>);

  readonly options = input.required<SelectOption<T>[]>();
  readonly value = model<T | null>(null);
  readonly label = input<string>('');
  readonly placeholder = input<string>('Select');
  readonly size = input<'md' | 'sm'>('md');

  protected readonly open = signal(false);
  protected readonly active = signal(0);
  protected readonly current = computed(() => this.options().find((o) => o.value === this.value()));

  protected toggle(): void {
    if (this.open()) { this.open.set(false); return; }
    this.active.set(Math.max(0, this.options().findIndex((o) => o.value === this.value())));
    this.open.set(true);
  }
  protected pick(v: T): void {
    this.value.set(v);
    this.open.set(false);
    this.host.nativeElement.querySelector('button')?.focus();
  }
  protected onKey(e: KeyboardEvent): void {
    const n = this.options().length;
    if (!this.open()) {
      if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) { e.preventDefault(); this.toggle(); }
      return;
    }
    if (e.key === 'ArrowDown') { e.preventDefault(); this.active.update((i) => (i + 1) % n); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); this.active.update((i) => (i - 1 + n) % n); }
    else if (e.key === 'Home') { e.preventDefault(); this.active.set(0); }
    else if (e.key === 'End') { e.preventDefault(); this.active.set(n - 1); }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.pick(this.options()[this.active()].value); }
    else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); this.open.set(false); }
    else if (e.key === 'Tab') { this.open.set(false); }
  }
  protected onDocClick(e: MouseEvent): void {
    if (this.open() && !this.host.nativeElement.contains(e.target as Node)) this.open.set(false);
  }
}
