import { Injectable, computed, signal } from '@angular/core';
import { Crop } from '../models/common.model';
import { DEFAULT_AREA } from './geo';

/**
 * Global working context (UX-IA §4.2): every list, map and chart filters by it.
 * TODO (build phase): mirror into the URL query (?crop=&season=&geo=) and persist per user.
 */
@Injectable({ providedIn: 'root' })
export class ContextStore {
  readonly crop = signal<Crop>('pigeon-pea');
  readonly season = signal('Kharif 2026');
  readonly state = signal<string>(DEFAULT_AREA.state);
  /** Null = all districts in the state (or the whole country when state is All India). */
  readonly district = signal<string | null>(DEFAULT_AREA.district);
  readonly block = signal<string | null>(null);

  readonly cropLabel = computed(() => (this.crop() === 'pigeon-pea' ? 'Pigeon pea' : 'Black gram'));

  /** Short name of the area pages talk about: block, else district, else state. */
  readonly placeLabel = computed(() => this.block() ?? this.district() ?? this.state());
  /** "district" | "state" | "block" | "country": what kind of area is selected. */
  readonly placeLevel = computed(() =>
    this.block() ? 'block' : this.district() ? 'district' : this.state() === 'All India' ? 'country' : 'state');

  setSeason(season: string): void {
    this.season.set(season);
  }

  setArea(state: string, district: string | null, block: string | null): void {
    this.state.set(state);
    this.district.set(district);
    this.block.set(district ? block : null);
  }

  setCrop(crop: Crop): void {
    this.crop.set(crop);
  }
}
