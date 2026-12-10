import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { DashboardApi } from '../../../core/api/dashboard.api';
import { Icon } from '../../../shared/components/icon.component';

/** FLD-01 — extension worker's daily screen. Mobile-first, 44px+ targets, Hindi-first toggle. */
@Component({
  selector: 'ip-field-today',
  imports: [RouterLink, Icon],
  templateUrl: './today.component.html',
  styleUrl: './today.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FieldToday {
  private readonly api = inject(DashboardApi);
  protected readonly data = toSignal(this.api.fieldToday());
  protected readonly lang = signal<'hi' | 'en'>('hi');
  /** Prototype toggle to show the offline state. */
  protected readonly offline = signal(true);
  protected readonly shared = signal(false);
}
