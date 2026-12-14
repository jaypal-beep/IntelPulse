import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Icon } from '../../../shared/components/icon.component';
import { PublicVariety } from '../../../core/models/variety.model';

const CROP_LABEL: Record<string, string> = { 'pigeon-pea': 'Pigeon pea', 'black-gram': 'Black gram' };
const SEED_LABEL: Record<string, string> = { available: 'Available', limited: 'Limited', unlisted: 'Not listed' };

/** Public variety card: one card for the catalogue grid and "More varieties" on the variety profile. */
@Component({
  selector: 'ip-variety-card',
  imports: [RouterLink, Icon],
  templateUrl: './variety-card.component.html',
  styleUrl: './variety-card.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VarietyCard {
  readonly v = input.required<PublicVariety>();
  protected readonly cropLabel = CROP_LABEL;
  protected readonly seedLabel = SEED_LABEL;
  protected readonly link = computed(() => ['/varieties', this.v().seedId]);
  protected readonly img = computed(() => {
    const v = this.v();
    const set = v.crop === 'pigeon-pea' ? ['img/varieties/pp-1.jpg', 'img/varieties/pp-2.jpg'] : ['img/varieties/bg-1.jpg', 'img/varieties/bg-2.jpg'];
    return set[parseInt(v.seedId.slice(-2), 10) % set.length];
  });
  protected readonly seedIcon = computed(() => { const s = this.v().seed; return s === 'available' ? 'circle-check' : s === 'limited' ? 'triangle-alert' : 'circle-help'; });
}
