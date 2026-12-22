import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/**
 * Two-tone filled icons for feature cards: lime for the main shape, forest for the base and details.
 * Drawn on a 48 × 48 grid. Size with font-size or width/height on the host (default 2rem).
 * Colours come from --duo-a (lime), --duo-b (forest) and --duo-c (cut-out fill, white), so a card can recolour them.
 */
export type DuoIconName = 'sprout' | 'book' | 'flask' | 'map-pin' | 'chart' | 'eye' | 'target' | 'checklist' | 'leaf' | 'seed-bag' | 'cloud-sun' | 'tractor' | 'bug' | 'manual' | 'microscope' | 'shield' | 'landmark' | 'graduation' | 'people' | 'report' | 'folder';

@Component({
  selector: 'ip-duo-icon',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { 'aria-hidden': 'true' },
  styles: [`
    :host { display: inline-block; width: 2rem; height: 2rem; flex: none; line-height: 0; }
    svg { width: 100%; height: 100%; overflow: visible; }
    .a { fill: var(--duo-a, var(--ip-primary-500)); }
    .b { fill: var(--duo-b, var(--ip-dark-bg)); }
    .c { fill: var(--duo-c, #fff); }
    .bs { fill: none; stroke: var(--duo-b, var(--ip-dark-bg)); stroke-width: 3; stroke-linecap: round; stroke-linejoin: round; }
  `],
  template: `
    <svg viewBox="0 0 48 48" focusable="false">
      @switch (name()) {
        @case ('sprout') {
          <!-- Registry: an open pulse pod (forest outline) holding four lime seeds, with its stem and a leaf -->
          <circle class="a" cx="15.5" cy="32.5" r="4" />
          <circle class="a" cx="21.5" cy="26.5" r="4" />
          <circle class="a" cx="27.5" cy="20.5" r="4" />
          <circle class="a" cx="33.5" cy="14.5" r="3.5" />
          <path class="bs" d="M8.5 39.5c-3-3-.5-11.5 9-21S35.5 5.5 38.5 8.5s.5 11.5-9 21-18 13-21 10z" />
          <path class="bs" d="M38.5 8.5c1-2 2.5-3.5 4.5-4" style="stroke-width: 2.5" />
          <path class="a" d="M41 6c4-1 6 1 5.5 4-3 .5-5-1-5.5-4z" />
        }
        @case ('book') {
          <!-- Open book: forest outline, right page filled lime, text lines on the left page -->
          <path class="a" d="M24 13.5c4.5-3.2 10-4.4 16.5-3.6v24.5c-6.5-.8-12 .4-16.5 3.6z" />
          <path class="bs" d="M24 13.5C19.5 10.3 14 9.1 7.5 9.9v24.5c6.5-.8 12 .4 16.5 3.6 4.5-3.2 10-4.4 16.5-3.6V9.9C34 9.1 28.5 10.3 24 13.5zM24 13.5V38" />
          <path class="bs" d="M12.5 17.5c2.7-.2 5.2.3 7.5 1.4M12.5 24c2.7-.2 5.2.3 7.5 1.4" style="stroke-width: 2.5" />
          <path class="bs" d="M4 15v23.5c7-1 13.7.4 20 4 6.3-3.6 13-5 20-4V15" />
        }
        @case ('flask') {
          <path class="a" d="M13.6 29h20.8l4.9 8.2A3.2 3.2 0 0 1 36.5 42h-25a3.2 3.2 0 0 1-2.8-4.8z" />
          <path class="bs" d="M18 5h12M20.5 5v13L8.7 37.2A3.2 3.2 0 0 0 11.5 42h25a3.2 3.2 0 0 0 2.8-4.8L27.5 18V5" />
          <circle class="b" cx="20" cy="35" r="2" />
          <circle class="b" cx="27" cy="32.5" r="1.5" />
        }
        @case ('map-pin') {
          <!-- Location pin: lime pin with forest outline and centre ring, over an outlined folded map -->
          <path class="bs" d="M5 35l10-4 18 4 10-4v8l-10 4-18-4-10 4zM15 31v8M33 35v8" style="stroke-width: 2.5" />
          <path class="a" d="M24 4a11 11 0 0 1 11 11c0 8.5-11 19-11 19S13 23.5 13 15A11 11 0 0 1 24 4z" />
          <path class="bs" d="M24 4a11 11 0 0 1 11 11c0 8.5-11 19-11 19S13 23.5 13 15A11 11 0 0 1 24 4z" />
          <circle class="bs" cx="24" cy="15" r="4" />
        }
        @case ('chart') {
          <!-- Dashboard: forest outlined board, lime bars rising inside, a stand below -->
          <rect class="a" x="13" y="24" width="5" height="9" rx="1" />
          <rect class="a" x="21.5" y="16" width="5" height="17" rx="1" />
          <rect class="a" x="30" y="20" width="5" height="13" rx="1" />
          <rect class="bs" x="5" y="6" width="38" height="31" rx="4" />
          <path class="bs" d="M18 43h12M24 37v6" />
        }
        @case ('eye') {
          <path class="c" d="M4 24s7.5-12 20-12 20 12 20 12-7.5 12-20 12S4 24 4 24z" />
          <circle class="a" cx="24" cy="24" r="7.5" />
          <circle class="b" cx="24" cy="24" r="3" />
          <path class="bs" d="M4 24s7.5-12 20-12 20 12 20 12-7.5 12-20 12S4 24 4 24z" />
        }
        @case ('target') {
          <circle class="a" cx="22" cy="26" r="10" />
          <circle class="bs" cx="22" cy="26" r="17" />
          <circle class="b" cx="22" cy="26" r="3.5" />
          <path class="bs" d="M22 26L38 10M33 7.5v5h5l4-4h-5V3.5z" style="stroke-width: 2.5" />
        }
        @case ('checklist') {
          <rect class="a" x="14" y="17" width="7" height="7" rx="1.75" />
          <rect class="a" x="14" y="29" width="7" height="7" rx="1.75" />
          <rect class="bs" x="8" y="7" width="32" height="37" rx="4.5" />
          <rect class="b" x="16" y="3.5" width="16" height="7" rx="2.5" />
          <path class="bs" d="M15.5 20.5l2 2 4-4.5M15.5 32.5l2 2 4-4.5M26 20.5h8M26 32.5h8" style="stroke-width: 2.5" />
        }
        @case ('leaf') {
          <path class="a" d="M9 39C9 20 21 8 41 7c-1 20-13 32-32 32z" />
          <path class="bs" d="M9 39C9 20 21 8 41 7c-1 20-13 32-32 32zM5 43l25-25M18 30h8M18 30v-8" />
        }
        @case ('seed-bag') {
          <path class="a" d="M8.4 28h31.2c.5 2 .6 4 .4 6-.5 4-4 7-8 7H16c-4 0-7.5-3-8-7-.2-2-.1-4 .4-6z" />
          <path class="bs" d="M17 14c-6 5.5-9.8 13-9 20 .5 4 4 7 8 7h16c4 0 7.5-3 8-7 .8-7-3-14.5-9-20M17 14h14M18.5 14L15 6.5h18L29.5 14" />
          <circle class="b" cx="18" cy="34" r="1.75" />
          <circle class="b" cx="24" cy="35.5" r="1.75" />
          <circle class="b" cx="30" cy="34" r="1.75" />
        }
        @case ('cloud-sun') {
          <circle class="a" cx="30" cy="17" r="8" />
          <path class="bs" d="M30 3v2.5M41.5 8l-1.8 1.8M44 17h-2.5M18.5 8l1.8 1.8" style="stroke-width: 2.5" />
          <path class="c" d="M14 42h19a8.5 8.5 0 0 0 0-17 11.5 11.5 0 0 0-21.8-.6A9 9 0 0 0 14 42z" />
          <path class="bs" d="M14 42h19a8.5 8.5 0 0 0 0-17 11.5 11.5 0 0 0-21.8-.6A9 9 0 0 0 14 42z" />
        }
        @case ('tractor') {
          <rect class="a" x="10" y="10" width="12" height="15" rx="2" />
          <rect class="a" x="22" y="20" width="18" height="9" rx="2" />
          <path class="bs" d="M10 27V10h12l3.5 10H38a2 2 0 0 1 2 2v8M33 20v-7" />
          <circle class="c" cx="15" cy="34" r="8" /><circle class="bs" cx="15" cy="34" r="8" />
          <circle class="b" cx="15" cy="34" r="2.5" />
          <circle class="c" cx="36" cy="37" r="5" /><circle class="bs" cx="36" cy="37" r="5" />
        }
        @case ('bug') {
          <ellipse class="a" cx="24" cy="29" rx="9" ry="11.5" />
          <ellipse class="bs" cx="24" cy="29" rx="9" ry="11.5" />
          <circle class="b" cx="24" cy="15" r="4.5" />
          <path class="bs" d="M24 19v21M15 25l-7-3M15 31H7M16 36l-6 4.5M33 25l7-3M33 31h8M32 36l6 4.5M21.5 11.5l-3-5M26.5 11.5l3-5" style="stroke-width: 2.5" />
        }
        @case ('manual') {
          <path class="a" d="M14 5h5v38h-5a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3z" />
          <rect class="bs" x="11" y="5" width="28" height="38" rx="3" />
          <path class="bs" d="M19 5v38M25 15h8M25 22h8M25 29h5" style="stroke-width: 2.5" />
        }
        @case ('microscope') {
          <!-- Microscope: lime eyepiece tube tilted left, forest arm curving down to the base, stage and lens -->
          <rect class="a" x="14" y="4" width="9" height="18" rx="2" transform="rotate(-30 18.5 13)" />
          <rect class="bs" x="14" y="4" width="9" height="18" rx="2" transform="rotate(-30 18.5 13)" />
          <path class="bs" d="M25 21c8 2 11 12 5 19M8 42h30M13 33h13M22.5 22.5l1.5 4.5" />
          <circle class="b" cx="25" cy="21" r="2.5" />
        }
        @case ('shield') {
          <path class="a" d="M24 4l16 6v11c0 10.5-6.8 19-16 23z" />
          <path class="bs" d="M24 4l16 6v11c0 10.5-6.8 19-16 23-9.2-4-16-12.5-16-23V10z" />
          <path class="bs" d="M24 15v10" /><circle class="b" cx="24" cy="31.5" r="2" />
        }
        @case ('landmark') {
          <path class="a" d="M24 5l18 9H6z" />
          <path class="bs" d="M24 5l18 9H6zM10 18v17M19 18v17M29 18v17M38 18v17M5 42h38M8 38h32" />
        }
        @case ('graduation') {
          <path class="a" d="M24 7l21 10-21 10L3 17z" />
          <path class="bs" d="M24 7l21 10-21 10L3 17zM12 21.5V32c0 3 5.4 6 12 6s12-3 12-6V21.5M43 18v12" />
          <circle class="b" cx="43" cy="32" r="2.5" />
        }
        @case ('people') {
          <circle class="a" cx="17" cy="15" r="7" />
          <path class="a" d="M4 40c0-7.2 5.8-13 13-13s13 5.8 13 13z" />
          <circle class="bs" cx="17" cy="15" r="7" />
          <path class="bs" d="M4 40c0-7.2 5.8-13 13-13s13 5.8 13 13zM31 8.5a6.5 6.5 0 0 1 0 13M34 27.5c5.5 1.4 10 6.3 10 12.5" />
        }
        @case ('report') {
          <path class="a" d="M14 27h6v9h-6zM22 22h6v14h-6zM30 30h4v6h-4z" />
          <path class="bs" d="M28 4H12a4 4 0 0 0-4 4v32a4 4 0 0 0 4 4h24a4 4 0 0 0 4-4V16zM28 4v12h12M14 14h8" />
        }
        @case ('folder') {
          <path class="a" d="M5 19h38l-3.5 19a3 3 0 0 1-3 2.5h-25a3 3 0 0 1-3-2.5z" />
          <path class="bs" d="M5 37V10a3 3 0 0 1 3-3h10l4 5h17a3 3 0 0 1 3 3v4M5 19h38l-3.5 19a3 3 0 0 1-3 2.5h-25a3 3 0 0 1-3-2.5z" />
        }
      }
    </svg>
  `,
})
export class DuoIcon {
  readonly name = input.required<DuoIconName>();
}
