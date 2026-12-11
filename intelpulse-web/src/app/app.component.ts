import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ToastHost } from './shared/components/toast-host.component';

@Component({
  selector: 'ip-root',
  imports: [RouterOutlet, ToastHost],
  template: `<router-outlet /><ip-toast-host />`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {}
