import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { Tone, WorkflowStatus } from '../../core/models/common.model';
import { Icon } from './icon.component';

const MAP: Record<WorkflowStatus, { label: string; tone: Tone; icon: string }> = {
  draft: { label: 'Draft', tone: 'neutral', icon: 'pencil' },
  validating: { label: 'Validating', tone: 'caution', icon: 'funnel' },
  'in-review': { label: 'In review', tone: 'review', icon: 'user-check' },
  'changes-requested': { label: 'Changes requested', tone: 'warning', icon: 'undo-2' },
  approved: { label: 'Approved', tone: 'info', icon: 'circle-check' },
  published: { label: 'Published', tone: 'success', icon: 'check' },
  superseded: { label: 'Superseded', tone: 'neutral', icon: 'layers' },
  retired: { label: 'Retired', tone: 'neutral', icon: 'archive' },
  rejected: { label: 'Rejected', tone: 'danger', icon: 'circle-x' },
};

/** Workflow status chip — tint + text shade + icon (Design.md §2.5). */
@Component({
  imports: [Icon],
  selector: 'ip-status-chip',
  template: `<span class="ip-chip ip-chip--{{ meta().tone }}"><ip-icon [name]="meta().icon" />{{ meta().label }}</span>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StatusChip {
  readonly status = input.required<WorkflowStatus>();
  protected readonly meta = computed(() => MAP[this.status()]);
}
