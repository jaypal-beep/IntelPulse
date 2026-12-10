import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { RiskLevel } from '../../core/models/common.model';
import { INDIA_STATES, INDIA_VIEWBOX } from './india-states.data';

/**
 * Risk map of India. Only the selected state is highlighted (filled by its risk level and outlined); every other state stays white.
 * With no state selected (All India), all programme states are filled. A pin marks the chosen district; its name shows on hover or
 * focus, and clicking it (or Enter) emits districtPick so the page can open the district summary.
 * Places are [latitude, longitude], fitted to the artwork's frame.
 */
export type Pt = [number, number];

export interface StateValue { state: string; risk: RiskLevel; note: string; }

const STATE_AT: Record<string, Pt> = { Odisha: [20.5, 84.4], Karnataka: [14.9, 76.0], 'Uttar Pradesh': [26.9, 80.9] };

export const DISTRICTS: Record<string, Pt> = {
  Kalahandi: [19.9, 83.2], Balangir: [20.7, 83.5], Nuapada: [20.6, 82.5], Rayagada: [19.2, 83.4],
  Kalaburagi: [17.3, 76.8], Bidar: [17.9, 77.5], Vijayapura: [16.8, 75.7],
  Lalitpur: [24.7, 78.4], Jhansi: [25.45, 78.6], Banda: [25.5, 80.3],
};

const LEVEL: Record<RiskLevel, string> = { high: 'High', medium: 'Medium', low: 'Low' };

/* Fitted to the artwork using the Odisha, Karnataka and Uttar Pradesh outlines. */
export const xy = ([lat, lon]: Pt) => ({ x: +(141 + (lon - 81.4) * 10.9).toFixed(1), y: +(254 - (lat - 17.8) * 12.5).toFixed(1) });

@Component({
  selector: 'ip-india-map',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <svg [attr.viewBox]="viewBox" role="img" [attr.aria-label]="label()">
      <!-- Other states: plain background, not interactive -->
      @for (s of background(); track s.name) {
        <path class="st st--bg" [attr.d]="s.d" aria-hidden="true" />
      }
      <!-- Programme states: coloured by risk, with a tooltip on hover or focus -->
      @for (s of shapes(); track s.name) {
        <path class="st st--{{ s.risk ?? 'none' }}" [class.st--on]="s.name === state()" [attr.d]="s.d"
              tabindex="0" role="img" [attr.aria-label]="s.name + (s.risk ? ': ' + level[s.risk] + ' risk' : '')"
              (mouseenter)="hovered.set(s.name)" (mouseleave)="hovered.set(null)"
              (focus)="hovered.set(s.name)" (blur)="hovered.set(null)" />
      }

      @if (pin(); as p) {
        <!-- Pin: the district name shows as a tooltip on hover or keyboard focus -->
        <g class="pin" tabindex="0" role="button" [attr.aria-label]="p.name + (p.note ? ': ' + p.note : '') + '. Open district summary'"
           (click)="districtPick.emit(p.name)" (keydown.enter)="districtPick.emit(p.name)">
          <g [attr.transform]="'translate(' + p.x + ',' + p.y + ')'">
            <circle class="hit" r="9" />
            <circle class="pulse" r="3.5" />
            <circle class="dot" r="3.5" />
          </g>
          <g class="tag" [attr.transform]="'translate(' + p.x + ',' + (p.y - 9) + ')'">
            <g class="tag-in">
              <rect [attr.x]="-p.w / 2" y="-20" [attr.width]="p.w" height="20" rx="6" />
              <path d="M-4 0 L0 4 L4 0 Z" />
              <text x="0" y="-6.5" text-anchor="middle"><tspan class="t-name">{{ p.name }}</tspan>@if (p.note) {<tspan class="t-note"> · {{ p.note }}</tspan>}</text>
            </g>
          </g>
        </g>
      }

      @if (tip(); as t) {
        <g class="tip" [attr.transform]="'translate(' + t.x + ',' + t.y + ')'" aria-hidden="true">
          <rect [attr.x]="-t.w / 2" y="-22" [attr.width]="t.w" height="20" rx="6" />
          <path d="M-4 -2 L0 2 L4 -2 Z" />
          <circle [attr.cx]="-t.w / 2 + 10" cy="-12" r="3" class="tip-dot tip-dot--{{ t.risk }}" />
          <text [attr.x]="-t.w / 2 + 17" y="-8.5"><tspan class="t-name">{{ t.name }}</tspan><tspan class="t-note"> · {{ t.level }} risk</tspan></text>
        </g>
      }
    </svg>
    <ul class="legend" aria-label="Map key">
      <li><i class="sw sw--high"></i>High</li>
      <li><i class="sw sw--medium"></i>Medium</li>
      <li><i class="sw sw--low"></i>Low</li>
    </ul>
  `,
  styles: `
    :host { display: block; }
    svg { display: block; width: 100%; height: auto; overflow: visible; }
    .st { fill: #fff; stroke: #B3C0A5; stroke-width: .6; stroke-linejoin: round; transition: fill .3s, opacity .2s; }
    .st--high { fill: #E8726C; }
    .st--medium { fill: #F0CB6E; }
    .st--low { fill: #8DCB7C; }
    .st--on { stroke: var(--ip-dark-bg); stroke-width: 1.4; }
    .st--bg { fill: #fff; pointer-events: none; }
    .st:not(.st--bg) { cursor: pointer; outline: none; }
    .st:not(.st--bg):hover, .st:not(.st--bg):focus-visible { opacity: .82; stroke: var(--ip-dark-bg); stroke-width: 1.4; }
    .tip { pointer-events: none; }
    .tip rect, .tip path { fill: var(--ip-dark-bg); }
    .tip text { fill: #fff; font-size: 9.5px; font-family: inherit; }
    .tip-dot--high { fill: #E8726C; } .tip-dot--medium { fill: #F0CB6E; } .tip-dot--low { fill: #8DCB7C; }

    .dot { fill: var(--ip-dark-bg); stroke: #fff; stroke-width: 1.5; }
    .pulse { fill: var(--ip-dark-bg); opacity: .35; transform-box: fill-box; transform-origin: center; animation: pulse 2.2s ease-out infinite; }
    .pin { cursor: pointer; outline: none; }
    .hit { fill: transparent; }
    .tag { pointer-events: none; }
    .tag-in { opacity: 0; transform: translateY(3px); transition: opacity .15s, transform .15s; }
    .pin:hover .tag-in, .pin:focus-visible .tag-in { opacity: 1; transform: none; }
    .pin:focus-visible .dot { stroke: var(--ip-primary-500); stroke-width: 2; }
    .tag rect, .tag path { fill: var(--ip-dark-bg); }
    .tag text { fill: #fff; font-size: 9.5px; font-family: inherit; }
    .t-name { font-weight: 700; }
    .t-note { fill: var(--ip-primary-300, #C2E699); font-weight: 500; }
    @keyframes pulse { from { transform: scale(1); opacity: .45; } to { transform: scale(3.4); opacity: 0; } }
    @media (prefers-reduced-motion: reduce) { .pulse { animation: none; } }

    .legend { display: flex; flex-wrap: wrap; justify-content: center; gap: .375rem 1rem; margin: .625rem 0 0; padding: 0; list-style: none; font-size: .75rem; color: var(--ip-grey-700); }
    .legend li { display: inline-flex; align-items: center; gap: .375rem; }
    .sw { width: .75rem; height: .75rem; border-radius: 3px; }
    .sw--high { background: #E8726C; } .sw--medium { background: #F0CB6E; } .sw--low { background: #8DCB7C; }
  `,
})
export class IndiaMap {
  /** Risk per state; states not listed show as "no data". */
  readonly values = input<StateValue[]>([]);
  /** Chosen state (outlined). */
  readonly state = input<string | null>(null);
  /** Chosen district, for the pin; falls back to the state's centre. */
  readonly district = input<string | null>(null);
  /** Short figure shown on the pin tag, e.g. "3 of 11 blocks high". */
  readonly pinNote = input<string | null>(null);
  /** Fires with the pinned district's name when the pin is clicked or activated by keyboard. */
  readonly districtPick = output<string>();

  protected readonly viewBox = INDIA_VIEWBOX;
  protected readonly level = LEVEL;

  private readonly byState = computed(() => new Map(this.values().map(v => [v.state, v])));

  private static readonly PROGRAMME = Object.keys(STATE_AT);
  /** States drawn in colour: the selected state only, or every programme state when none is selected. */
  private readonly lit = computed(() => {
    const s = this.state();
    return s && s !== 'All India' ? [s] : IndiaMap.PROGRAMME;
  });
  protected readonly background = computed(() => INDIA_STATES.filter(s => !this.lit().includes(s.name)));
  protected readonly shapes = computed(() =>
    INDIA_STATES.filter(s => this.lit().includes(s.name)).map(s => ({ ...s, risk: this.byState().get(s.name)?.risk ?? null })));

  /** State under the pointer (or focused), for the tooltip. */
  protected readonly hovered = signal<string | null>(null);
  protected readonly tip = computed(() => {
    const name = this.hovered();
    const v = name ? this.byState().get(name) : undefined;
    if (!name || !v) return null;
    const { x, y } = xy(STATE_AT[name]);
    const level = LEVEL[v.risk];
    return { name, level, risk: v.risk, x, y, w: name.length * 5.9 + (level.length + 8) * 4.9 + 26 };
  });

  protected readonly pin = computed(() => {
    const d = this.district(), s = this.state();
    const at = (d && DISTRICTS[d]) || (s && STATE_AT[s]);
    const name = d && DISTRICTS[d] ? d : s;
    if (!at || !name) return null;
    const note = this.pinNote();
    const { x, y } = xy(at);
    const w = name.length * 5.9 + (note ? note.length * 4.9 + 12 : 0) + 18;
    return { name, note, x, y, w };
  });

  protected readonly label = computed(() => {
    const parts = this.values().map(v => `${v.state} ${LEVEL[v.risk].toLowerCase()} risk, ${v.note}`);
    const p = this.pin();
    return `Pod borer risk map of India. ${parts.join('; ')}.` + (p ? ` ${p.name} marked${p.note ? ': ' + p.note : ''}.` : '');
  });
}
