import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { catchError, map, of, startWith, switchMap } from 'rxjs';
import { VarietyApi } from '../../../core/api/variety.api';
import { VarietyDetail } from '../../../core/models/variety.model';
import { WorkflowStatus } from '../../../core/models/common.model';
import { SourceBadge } from '../../../shared/components/source-badge.component';
import { StatusChip } from '../../../shared/components/status-chip.component';
import { Icon } from '../../../shared/components/icon.component';

type Load = { state: 'loading' } | { state: 'ok'; v: VarietyDetail } | { state: 'missing' };

@Component({
  selector: 'ip-variety-profile',
  imports: [RouterLink, SourceBadge, StatusChip, Icon],
  templateUrl: './variety-profile.component.html',
  styleUrl: './variety-profile.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VarietyProfile {
  private readonly api = inject(VarietyApi);
  /** Bound from the :seedId route param. */
  readonly seedId = input.required<string>();

  protected readonly load = toSignal(
    toObservable(this.seedId).pipe(
      switchMap((id) =>
        this.api.get(id).pipe(
          map((v): Load => ({ state: 'ok', v })),
          catchError(() => of<Load>({ state: 'missing' })),
          startWith<Load>({ state: 'loading' }),
        ),
      ),
    ),
    { initialValue: { state: 'loading' } as Load },
  );

  protected readonly tabs = ['Overview', 'Traits', 'Suitability', 'Package of practices', 'Performance', 'Lifecycle', 'Seed availability', 'Versions'];
  protected readonly tab = signal('Overview');

  protected readonly yMax = 30;
  protected pct(v: number): number {
    return (v / this.yMax) * 100;
  }
  protected gap(claim: number, y: number): number {
    return Math.round(((claim - y) / claim) * 100);
  }
  protected readonly claimMid = computed(() => {
    const l = this.load();
    return l.state === 'ok' ? (l.v.claimRange[0] + l.v.claimRange[1]) / 2 : 0;
  });
  protected readonly gapRange = computed(() => {
    const l = this.load();
    if (l.state !== 'ok') return '';
    const gaps = l.v.districtYields.map((d) => this.gap(this.claimMid(), d.yield));
    return `${Math.min(...gaps)}–${Math.max(...gaps)}%`;
  });

  protected dotColour(s: WorkflowStatus): string {
    return s === 'published' ? 'var(--ip-primary-500)' : s === 'changes-requested' ? 'var(--ip-warning)' : 'var(--ip-neutral)';
  }
}
