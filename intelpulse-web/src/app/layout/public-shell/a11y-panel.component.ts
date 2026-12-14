import { ChangeDetectionStrategy, Component, ElementRef, effect, inject, input, output, viewChild } from '@angular/core';
import { Icon } from '../../shared/components/icon.component';
import { A11yFlag, A11yService } from './a11y.service';

interface Tile { key: string; label: string; icon: string; on: () => boolean; act: () => void; hint?: string }

/**
 * Accessibility drawer (public zone). Slides in from the right; tiles toggle display options.
 * Esc or the backdrop closes it, and focus goes back to the button that opened it.
 */
@Component({
  selector: 'ip-a11y-panel',
  imports: [Icon],
  template: `
    <div class="a11y-backdrop" [class.open]="open()" (click)="closed.emit()" aria-hidden="true"></div>
    <aside class="a11y" [class.open]="open()" role="dialog" aria-modal="true" aria-labelledby="a11y-h" [attr.aria-hidden]="!open()" [attr.inert]="open() ? null : ''" (keydown.escape)="closed.emit()">
      <header class="a11y-head">
        <span class="a11y-head-ico"><ip-icon name="accessibility" /></span>
        <div>
          <h2 id="a11y-h">Accessibility</h2>
          <p>Adjust how this site looks and reads for you.</p>
        </div>
        <button #closeBtn type="button" class="a11y-x" (click)="closed.emit()" aria-label="Close accessibility options"><ip-icon name="x" /></button>
      </header>
      <div class="a11y-body">
        @for (g of groups; track g.title) {
          <h3 class="a11y-group">{{ g.title }}</h3>
          <div class="a11y-grid">
            @for (t of g.tiles; track t.key) {
              <button type="button" class="a11y-tile" [class.on]="t.on()" [attr.aria-pressed]="t.on()" (click)="t.act()" [title]="t.hint ?? ''">
                <span class="a11y-tile-ico"><ip-icon [name]="t.icon" /></span>
                <span class="a11y-tile-lbl">{{ t.label }}</span>
                <span class="a11y-tick" aria-hidden="true"><ip-icon name="check" /></span>
              </button>
            }
          </div>
        }
      </div>
      <footer class="a11y-foot">
        <button type="button" class="pbtn pbtn--outline a11y-reset" (click)="a11y.reset()" [disabled]="!a11y.changed"><ip-icon name="rotate-ccw" />Reset all settings</button>
      </footer>
    </aside>
  `,
  styleUrl: './a11y-panel.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class A11yPanel {
  protected readonly a11y = inject(A11yService);
  readonly open = input(false);
  readonly closed = output<void>();
  private readonly closeBtn = viewChild<ElementRef<HTMLButtonElement>>('closeBtn');

  private flag(key: A11yFlag, label: string, icon: string, hint?: string): Tile {
    return { key, label, icon, hint, on: () => this.a11y.on(key), act: () => this.a11y.toggle(key) };
  }

  protected readonly groups: { title: string; tiles: Tile[] }[] = [
    { title: 'Reading', tiles: [
      { key: 'tts', label: 'Read aloud', icon: 'volume-2', hint: 'Reads the selected text, or the whole page', on: () => this.a11y.speaking(), act: () => this.a11y.toggleSpeech() },
      { key: 'big', label: 'Bigger text', icon: 'a-arrow-up', on: () => this.a11y.textSize() === 2, act: () => this.a11y.toggleSize(2) },
      { key: 'small', label: 'Smaller text', icon: 'a-arrow-down', on: () => this.a11y.textSize() === 0, act: () => this.a11y.toggleSize(0) },
      this.flag('lineh', 'Line height', 'arrow-up-down'),
      this.flag('spacing', 'Text spacing', 'move-horizontal'),
      this.flag('dyslexia', 'Dyslexia friendly', 'type'),
    ] },
    { title: 'Display', tiles: [
      this.flag('links', 'Highlight links', 'link'),
      this.flag('noimg', 'Hide images', 'image-off'),
      this.flag('cursor', 'Big cursor', 'mouse-pointer-2'),
      this.flag('dark', 'Dark mode', 'moon'),
      this.flag('invert', 'Invert colours', 'contrast'),
    ] },
  ];

  constructor() {
    // Move focus into the drawer when it opens
    effect(() => { if (this.open()) setTimeout(() => this.closeBtn()?.nativeElement.focus(), 50); });
  }
}
