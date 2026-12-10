import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { SourceKind, Tone } from '../../core/models/common.model';
import { Icon } from './icon.component';

const MAP: Record<SourceKind, { label: string; tone: Tone; icon: string }> = {
  breeder: { label: 'Breeder claim', tone: 'caution', icon: 'megaphone' },
  field: { label: 'Field validated', tone: 'success', icon: 'clipboard-check' },
  model: { label: 'Model estimate', tone: 'review', icon: 'cpu' },
  external: { label: 'External system', tone: 'info', icon: 'external-link' },
};

/** Where a knowledge value comes from (Design.md §2.6). */
@Component({
  imports: [Icon],
  selector: 'ip-source-badge',
  template: `<span class="ip-chip ip-chip--{{ meta().tone }}"><ip-icon [name]="meta().icon" />{{ label() ?? meta().label }}</span>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SourceBadge {
  readonly source = input.required<SourceKind>();
  readonly label = input<string>();
  protected readonly meta = computed(() => MAP[this.source()]);
}
