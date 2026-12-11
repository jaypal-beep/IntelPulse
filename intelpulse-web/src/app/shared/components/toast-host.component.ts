import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Toast, ToastKind, ToastService } from '../../core/toast/toast.service';
import { Icon, IconName } from './icon.component';

const ICONS: Record<ToastKind, IconName> = { success: 'circle-check', info: 'info', warning: 'triangle-alert', danger: 'circle-x', soon: 'hourglass' };

/** Renders ToastService toasts. Placed once, in the root component. */
@Component({
  selector: 'ip-toast-host',
  imports: [Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="ip-toasts" aria-label="Notifications">
      @for (t of svc.toasts(); track t.id) {
        <div class="ip-toast ip-toast--{{ t.kind }}" [attr.role]="t.kind === 'danger' ? 'alert' : 'status'" [attr.aria-live]="t.kind === 'danger' ? 'assertive' : 'polite'"
             [style.--ip-toast-ms]="t.ms + 'ms'" (animationend)="ended($event, t)">
          <span class="ip-toast__ico"><ip-icon [name]="icon[t.kind]" /></span>
          <div class="ip-toast__body">
            <p class="ip-toast__title">{{ t.title }}</p>
            @if (t.message) { <p class="ip-toast__msg">{{ t.message }}</p> }
            @if (t.action; as a) { <button type="button" class="ip-toast__act" (click)="a.run(); svc.dismiss(t.id)">{{ a.label }}</button> }
          </div>
          <button type="button" class="ip-toast__close" (click)="svc.dismiss(t.id)" aria-label="Dismiss"><ip-icon name="x" /></button>
          <span class="ip-toast__timer" aria-hidden="true"></span>
        </div>
      }
    </section>
  `,
})
export class ToastHost {
  protected readonly svc = inject(ToastService);
  protected readonly icon = ICONS;
  /** The timer bar's animation running out closes the toast; hover/focus pauses it in CSS. */
  protected ended(e: AnimationEvent, t: Toast): void { if (e.animationName.includes('ip-toast-timer')) this.svc.dismiss(t.id); }
}
