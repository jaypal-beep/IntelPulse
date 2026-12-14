# Design — IntelPulse Design System

> Built on **Bootstrap 5.3.9**, themed with the IntelPulse palette.
> **Design-system basis:** UX pack Step 5 says "design system on **UX4G**", and the Workshop Pack (E1) proposes the **Krishi-DSS look** (forest, lime, mint, Roboto) with dark text on lime. This file fits both: UX4G is built on Bootstrap, so our Bootstrap 5.3 theme stays UX4G-compatible, and the forest/lime palette below is the Krishi-DSS look. *Open: "mint" isn't in our palette yet; confirm the swatch with the Krishi-DSS files.*
>
> The palette hex values were **sampled from the supplied palette image** (Primary, Dark BG, Grey scale, Status colours). Confirm them against the source design file (Figma) before they are frozen.
> All contrast ratios in this document were calculated with the WCAG 2.1 formula.

---

## 1. Design principles

| # | Principle | In practice |
|---|---|---|
| 1 | **Grounded in the field** | A green identity taken from the crop; real agronomic units (q/ha, ha, days to maturity), seasons (Kharif, Rabi, Summer) and place names in every example. |
| 2 | **Evidence you can see** | Every knowledge value carries a source badge (*Breeder claim*, *Field validated*, *Model estimate*), a status chip and a version. Trust is designed, not assumed. |
| 3 | **Context always on** | Crop · Season · Geography sits in the top context bar and filters everything. Users never lose where they are. |
| 4 | **Calm, dense, scannable** | Government and scientific users work with data. Use white space, clear hierarchy, tables and maps over decoration. One primary action per view. |
| 5 | **Show only what the role needs** | Navigation and actions are filtered by role. Fewer choices, faster tasks. |
| 6 | **Field-ready** | The extension worker uses a phone outdoors with patchy network: large targets, high contrast, offline states, local language. |
| 7 | **Accessible and multilingual** | WCAG 2.1 AA; layouts survive Hindi and other Indian scripts at +40% text length. |
| 8 | **Bootstrap first** | Use Bootstrap components and utilities; customise through tokens; add a new pattern only after review. |

---

## 2. Colour palette

### 2.1 Primary — Leaf green (11 steps)

| Token | Hex | Swatch use |
|---|---|---|
| `--ip-primary-900` | `#1C290A` | Darkest text on light-green surfaces, dark-mode surfaces |
| `--ip-primary-800` | `#375214` | Headings on tints, text on `primary-100`, pressed state |
| `--ip-primary-700` | `#537A1F` | **Links, text buttons, icons, focus ring, active nav text** (5.03:1 on white) |
| `--ip-primary-600` | `#6EA329` | Hover state for base buttons, chart series 2, borders of selected items |
| `--ip-primary-500` ★ **Base** | `#8ACC33` | **Primary buttons (with dark text), selected chips, progress bars, map highlight, chart series 1** |
| `--ip-primary-400` | `#A1D65C` | Hover tint on dark backgrounds, chart series 3 |
| `--ip-primary-300` | `#B9E085` | Decorative fills, chart series 4 |
| `--ip-primary-200` | `#D0EBAD` | Selected row background, active tab underline track |
| `--ip-primary-100` | `#E8F5D6` | Active nav item background, info panels, tag fills |
| `--ip-primary-50` | `#F3FAEB` | Section backgrounds, hover row |
| `--ip-primary-25` | `#F8FCF3` | Subtle page band, card header tint |

> ⚠️ **The base green `#8ACC33` is a light colour.** White text on it is only **1.95:1** (fails). Always use **dark text (`#191919`, 9.01:1)** on base green. For white text on green, use `primary-800` (8.83:1) or Dark BG (10.29:1).

### 2.2 Dark BG

| Token | Hex | Use |
|---|---|---|
| `--ip-dark-bg` ★ **Base** | `#164936` | **Top app bar, login hero panel, footer, dark callout sections, sidebar in dark-nav mode.** White text 10.29:1. Base green on it 5.28:1, so base-green accents (active indicator, badges) read well on it. |

### 2.3 Grey scale (neutral, 11 steps)

| Token | Hex | Use |
|---|---|---|
| `--ip-grey-900` | `#191919` | **Body text**, text on base green |
| `--ip-grey-800` | `#333333` | Headings (alternative), dark surfaces |
| `--ip-grey-700` | `#4C4C4C` | Secondary text (8.59:1) |
| `--ip-grey-600` | `#666666` | **Muted text, captions, placeholders** (5.74:1 — lightest allowed for text on white) |
| `--ip-grey-500` | `#7F7F7F` | Icons, large text and input borders only (4.0:1 on white — too light for body text) |
| `--ip-grey-400` | `#999999` | Disabled icons, chart axis lines |
| `--ip-grey-300` | `#B2B2B2` | Input borders (≥ 3:1 for UI components against white is **not met**; use `grey-500` for form control borders when strict compliance is needed) |
| `--ip-grey-200` | `#CCCCCC` | Dividers, table borders |
| `--ip-grey-100` | `#E5E5E5` | Card borders, skeleton loaders |
| `--ip-grey-50` | `#F2F2F2` | App background behind cards, disabled field background |
| `--ip-grey-25` | `#F7F7F7` | Sidebar background, zebra rows |

> Form control borders: Bootstrap default uses a light border. For WCAG 1.4.11 (3:1 for UI components), set `$input-border-color` to `grey-500` (`#7F7F7F`, 4.0:1).

### 2.4 Status colours

The fill colours come from the palette image. The **text** and **tint** shades are derived so that status text passes 4.5:1, and are marked *derived*.

| Status token | Fill (image) | Text shade (derived) | Tint bg (derived) | Text on tint | Meaning in IntelPulse |
|---|---|---|---|---|---|
| `danger` | `#DE4841` | `#B83C36` | `#FAE5E4` | 4.65:1 | Error, rejected, high risk, failed job, validation error |
| `success` | `#66BD50` | `#417933` | `#EAF6E6` | 4.70:1 | Published, approved, sync OK, field validated |
| `warning` | `#EF934D` | `#995E31` | `#FDF0E6` | 4.70:1 | Needs attention, returned for changes, medium risk, data issues |
| `caution` | `#EBBC46` | `#866B28` | `#FCF6E5` | 4.69:1 | Pending, scheduled, breeder claim (unverified), low risk |
| `review` (purple) | `#AC80F7` | `#7A5BAF` | `#F3EDFE` | 4.66:1 | In expert review, AI-generated / model estimate |
| `info` (blue) | `#4568F2` | `#3D5DD7` | `#E5EAFD` | 4.68:1 | Information, links to external systems, submitted |
| `neutral` | `#C3C9D0` | `#6B6F72` | `#F7F7F8` | 4.74:1 | Draft, superseded, retired, inactive |

**Rules for status colour**
- Chips and badges: **tint background + text shade + icon**. Never colour alone.
- Solid fills (map legends, chart series, progress, dots): use the **fill** colour. Put dark text (`#191919`) on success, warning, caution, review, neutral fills. White text on fills only for `info` (4.65:1); for `danger` solid buttons use the text shade `#B83C36` as background (white 5.62:1).
- Primary green and `success` green are different on purpose: primary = brand and actions, success = outcome state.

### 2.5 Workflow status → colour

| Workflow state | Token | Icon (Lucide) |
|---|---|---|
| Draft | neutral | `pencil` |
| Validating | caution | `funnel` |
| In review | review | `user-check` |
| Changes requested | warning | `undo-2` |
| Approved (not yet synced) | info | `circle-check` |
| Published | success | `check` |
| Superseded | neutral | `layers` |
| Retired | neutral | `archive` |
| Rejected | danger | `circle-x` |

Status list agreed with the UX pack on 2026-12-10 (`UX-InformationArchitecture.md` §5).

### 2.6 Source badges

| Badge | Token | Icon |
|---|---|---|
| Breeder claim | caution | `megaphone` |
| Field validated (trial / CCE) | success | `clipboard-check` |
| Model estimate (AI) | review | `cpu` |
| External system (VISTAAR, AgriStack …) | info | `external-link` |

### 2.7 Data visualisation palette

- **Sequential (suitability, yield, adoption):** `primary-50 → 100 → 200 → 300 → 400 → 500 → 600 → 700 → 800` (low → high).
- **Diverging (yield gap, claim vs actual):** `danger #DE4841 → #FAE5E4 → grey-50 → #E8F5D6 → primary-700 #537A1F`.
- **Risk (Farmer Risk Index, crop-loss heat map):** low `caution #EBBC46` → medium `warning #EF934D` → high `danger #DE4841`. Always with a labelled legend.
- **Categorical (max 6 series):** `primary-700 #537A1F`, `info #4568F2`, `warning #EF934D`, `review #AC80F7`, `caution #EBBC46`, `grey-600 #666666`.
- Pigeon pea vs black gram comparisons: **pigeon pea = `caution #EBBC46`** (toor yellow), **black gram = `grey-800 #333333`** (urad black).

### 2.8 Dark mode (`data-bs-theme="dark"`)

| Role | Light | Dark |
|---|---|---|
| Page background | `#FFFFFF` / `grey-50` | `#0F1A15` (derived from Dark BG) |
| Surface (card) | `#FFFFFF` | `#16231C` |
| Top bar | `--ip-dark-bg #164936` | `#0B2A1F` |
| Body text | `grey-900` | `grey-50 #F2F2F2` |
| Muted text | `grey-600` | `grey-400 #999999` |
| Link / accent | `primary-700` | `primary-400 #A1D65C` |
| Primary button | base `#8ACC33` + dark text | same |
| Borders | `grey-100/200` | `#2A3B32` |

Dark mode is designed but optional for the MVP prototype (P2).

---

## 3. Typography

### 3.1 Typefaces

| Use | Font | Fallback |
|---|---|---|
| UI, headings, body | **Roboto** (self-hosted, weights 300, 400, 500, 700) | `system-ui, -apple-system, "Segoe UI", Arial, sans-serif` |
| Hindi / Marathi (Devanagari) | **Noto Sans Devanagari** | `"Mangal", sans-serif` |
| Telugu / Odia (if added) | Noto Sans Telugu / Noto Sans Oriya | system |
| Numbers in tables & KPIs | Roboto with `font-variant-numeric: tabular-nums` | — |
| Code / IDs (SeedID, API keys) | `ui-monospace, "SFMono-Regular", Consolas, monospace` | — |

`$font-family-sans-serif: "Roboto", "Noto Sans Devanagari", system-ui, -apple-system, "Segoe UI", Arial, sans-serif;`

### 3.2 Type scale (base 16 px)

| Token | Size / line-height | Weight | Bootstrap mapping | Use |
|---|---|---|---|---|
| `display` | 36 / 44 | 700 | `.display-6` (overridden) | Login hero, KPI hero number |
| `h1` | 30 / 38 | 700 | `h1`, `.h1` | Page title |
| `h2` | 24 / 32 | 600 | `h2` | Section title |
| `h3` | 20 / 28 | 600 | `h3` | Card title, dialog title |
| `h4` | 18 / 26 | 600 | `h4` | Sub-section, table group |
| `body-lg` | 18 / 28 | 400 | `.lead` | Intro text, field app body |
| `body` | 16 / 24 | 400 | base | Default text |
| `body-sm` | 14 / 20 | 400/500 | `.small`, `small` | Table cells, helper text, labels |
| `caption` | 12 / 16 | 500 | `.ip-caption` | Chart axes, timestamps, badges (minimum size) |

- Labels and buttons: 14–16 px, weight 500–600, **sentence case** (no all-caps).
- Maximum line length for reading text: ~70 characters (`max-width: 70ch`).
- Field app: body 16 px minimum, primary actions 16 px / 600.

---

## 4. Spacing, layout, shape

### 4.1 Spacing (Bootstrap spacers, base 4 px)

| Bootstrap | px | Use |
|---|---|---|
| `0` | 0 | — |
| `1` | 4 | Icon-to-text gap, chip padding-y |
| `2` | 8 | Inline gaps, compact table padding |
| `3` | 16 | Default padding, gap between fields |
| `4` | 24 | Card padding, gap between cards |
| `5` | 48 | Section spacing |
| `6` *(added)* | 64 | Page-level bands |

### 4.2 Layout grid
- Bootstrap 12-column grid, gutter `1.5rem` (24 px); container max `1320px` (`xxl`), dashboards may use `container-fluid`.
- **App shell:** top bar 56 px (Dark BG) · context bar 48 px · sidebar 248 px expanded / 72 px collapsed · content padding 24 px.
- Below `lg` (992 px) the sidebar becomes an `NgbOffcanvas`; below `md` the context bar collapses into a single "Context" button that opens a sheet.
- **Field app:** single column, 16 px gutters, bottom navigation 64 px, sticky primary action.

### 4.3 Shape and elevation

| Token | Value | Use |
|---|---|---|
| `$border-radius-sm` | 4 px | Chips, small inputs |
| `$border-radius` | 8 px | Buttons, inputs, dropdowns |
| `$border-radius-lg` | 12 px | Cards, modals, panels |
| `$border-radius-pill` | 50rem | Status chips, toggles |
| `shadow-sm` | `0 1px 2px rgba(25,25,25,.08)` | Cards |
| `shadow` | `0 4px 12px rgba(25,25,25,.10)` | Dropdowns, popovers |
| `shadow-lg` | `0 12px 32px rgba(25,25,25,.14)` | Modals, offcanvas |

---

## 5. Bootstrap theme mapping

`src/styles/_tokens.scss` + `_bootstrap-overrides.scss` (imported **before** Bootstrap):

```scss
// ---------- Tokens ----------
$ip-primary: (
  900: #1C290A, 800: #375214, 700: #537A1F, 600: #6EA329, 500: #8ACC33,
  400: #A1D65C, 300: #B9E085, 200: #D0EBAD, 100: #E8F5D6, 50: #F3FAEB, 25: #F8FCF3
);
$ip-grey: (
  900: #191919, 800: #333333, 700: #4C4C4C, 600: #666666, 500: #7F7F7F,
  400: #999999, 300: #B2B2B2, 200: #CCCCCC, 100: #E5E5E5, 50: #F2F2F2, 25: #F7F7F7
);
$ip-dark-bg: #164936;

$ip-status: (
  danger:  (fill: #DE4841, text: #B83C36, tint: #FAE5E4),
  success: (fill: #66BD50, text: #417933, tint: #EAF6E6),
  warning: (fill: #EF934D, text: #995E31, tint: #FDF0E6),
  caution: (fill: #EBBC46, text: #866B28, tint: #FCF6E5),
  review:  (fill: #AC80F7, text: #7A5BAF, tint: #F3EDFE),
  info:    (fill: #4568F2, text: #3D5DD7, tint: #E5EAFD),
  neutral: (fill: #C3C9D0, text: #6B6F72, tint: #F7F7F8)
);

// ---------- Bootstrap overrides ----------
$primary:   map-get($ip-primary, 500);
$secondary: map-get($ip-grey, 600);
$success:   #66BD50;
$info:      #4568F2;
$warning:   #EF934D;
$danger:    #DE4841;
$light:     map-get($ip-grey, 25);
$dark:      $ip-dark-bg;

$body-color:        map-get($ip-grey, 900);
$body-bg:           #FFFFFF;
$body-secondary-color: map-get($ip-grey, 600);
$border-color:      map-get($ip-grey, 100);
$link-color:        map-get($ip-primary, 700);
$link-hover-color:  map-get($ip-primary, 800);

// Dark text on light fills (base green, success, warning)
$min-contrast-ratio: 4.5;
$color-contrast-dark:  map-get($ip-grey, 900);
$color-contrast-light: #FFFFFF;

$font-family-sans-serif: "Roboto", "Noto Sans Devanagari", system-ui, -apple-system, "Segoe UI", Arial, sans-serif;
$font-size-base: 1rem;
$h1-font-size: 1.875rem; $h2-font-size: 1.5rem; $h3-font-size: 1.25rem;
$h4-font-size: 1.125rem; $h5-font-size: 1rem;   $h6-font-size: .875rem;
$headings-font-weight: 600;

$border-radius: .5rem; $border-radius-sm: .25rem; $border-radius-lg: .75rem;
$input-border-color: map-get($ip-grey, 500);
$focus-ring-color: rgba(83, 122, 31, .35);   // primary-700
$input-focus-border-color: map-get($ip-primary, 700);
$spacers: (0: 0, 1: .25rem, 2: .5rem, 3: 1rem, 4: 1.5rem, 5: 3rem, 6: 4rem);

$navbar-dark-color: rgba(255,255,255,.85);
$navbar-dark-active-color: #FFFFFF;
```

Also expose every token as a CSS custom property (`--ip-primary-700`, `--ip-status-review-tint`, …) in `:root` and `[data-bs-theme=dark]` so components and charts read the same values.

> Because `$primary` is light, Bootstrap's `color-contrast()` automatically puts dark text on `.btn-primary`, `.bg-primary` and `.badge.text-bg-primary`. Do not force `text-white` on them.

---

## 6. UI components

All components are Bootstrap / ng-bootstrap based, wrapped as `ip-*` Angular components where they need logic or consistency. Each has: variants, sizes, states (default, hover, focus, active, disabled, loading, error) and a Storybook story.

### 6.1 Foundations

| Component | Base | Spec |
|---|---|---|
| **Button** `ip-button` | `.btn` | Variants, sizes and states in §6.1.1. Loading = spinner + label kept. Icon-only buttons (`.btn-icon`) need `aria-label` and a tooltip. |
| **Icon** `ip-icon` | **Lucide** (`lucide` package) | Line icons on a 24 px grid, **2 px stroke, round caps and joins**, no fills (active nav uses colour, not a filled icon). Rendered at 16 / 20 / 24 px (`--ip-icon-size`, default 1.25em of the text); `grey-600` default, `primary-700` interactive. Add an icon by registering its Lucide name in `icon.component.ts`. |
| **Link** | `a` | `primary-700`, underline on hover/focus; external links show `external-link` |
| **Divider** | `hr` | `grey-100` |

#### 6.1.1 Buttons

Source: `src/styles/_components.scss` ("Buttons"). Weight 500, sentence case, one line (never wraps), icon on the left.

| Size | Class | Height | Font | Side padding | Radius | Icon / gap | Use |
|---|---|---|---|---|---|---|---|
| Small | `.btn-sm` | 32 px | 13 px | 12 px | 8 px | 14 / 5 px | Card headers, toolbars, table actions, compare tray |
| **Medium (default)** | `.btn` | **36 px** | **14 px** | 14 px | 8 px | 16 / 6 px | Page header actions, forms, panels |
| Large | `.btn-lg` | 44 px | 15 px | 20 px | 10 px | 18 / 8 px | Field app and touch-first screens (44 px minimum touch target) |
| Icon only | `.btn-icon` (+ size) | 32 / 36 / 44 px square | — | 0 | as size | as size | Close, more actions; needs `aria-label` |

| Variant | Class | Rest | Hover | Pressed | Use |
|---|---|---|---|---|---|
| Primary | `.btn-primary` | Base green `#8ACC33`, dark text | Dark BG `#164936` sweeps in from the left (350 ms), text turns base green, icon nudges 2 px right | Scales to 97% | The one main action on a screen ("Save draft", "Submit for review") |
| Secondary | `.btn-outline-brand` | White, 1 px `primary-700` border, `primary-800` text | Base green sweeps in, dark text | Scales to 97% | Other actions beside a primary ("Export list") |
| Text | `.btn-link` | No box, `primary-800` text | Underline (3 px offset), Dark BG text | — | Low-emphasis actions ("Clear all", "View all") |
| Danger | `.btn-danger` | `#B83C36`, white text | Darker | Scales to 97% | Destructive confirm only |

**On dark surfaces** (compare tray, dark cards, dark bars — add `.ip-on-dark`): the primary button keeps its lime fill but its hover sweeps to **white with Dark BG text** (the normal dark sweep would vanish into the background); disabled is white 12% with white 50% text. Link buttons are white, hover adds a white 10% wash instead of an underline.

**Shared states.** Focus (keyboard only, `:focus-visible`): 3 px base-green 40% ring. Disabled: `grey-50` fill, `grey-100` border, `grey-400` text, `not-allowed` cursor, no hover sweep. Loading: spinner replaces the icon, label stays, button disabled. With `prefers-reduced-motion`, the sweep and press are off.

**Layout.** Put the primary button last (rightmost). Keep 8 px between buttons. A header has at most one primary. On phones, page header buttons stretch to share the full width.

### 6.2 Form controls

| Component | Base | Spec |
|---|---|---|
| **Text input / textarea** | `.form-control`, `.ip-input` | Sizes, states and anatomy in §6.2.2 |
| **Select** `ip-select` | custom listbox (`shared/components/select.component.ts`) | Trigger: white, 1 px `--ip-line` border, radius 10 px, 40 px (`size="sm"`: 32 px, radius 8 px), value 14 px / 500, grey-500 chevron that turns 180° when open. Hover border `primary-600`; open / focus border `primary-700` + 3 px `primary-500` 35% ring. Menu: white, radius 12 px, 6 px padding, shadow `0 12px 32px rgba(22,73,54,.14)`, opens below aligned right; rows 36 px, hover `primary-50`, selected row `primary-800` 600 weight + check icon. Keyboard: ↓/↑/Home/End move, Enter/Space pick, Esc/Tab close; click outside closes. Optional inline label ("Sort by") in grey-600 13 px. Native `.form-select` only inside long forms; long lists → `ip-typeahead` |
| Typeahead / search | `NgbTypeahead` | Variety search, district search; shows match highlighting |
| **Checkbox** | `.form-check` + `.form-check-input[type=checkbox]` | 18 px box, radius 5 px, 1.5 px `grey-300` border, white. Hover border `primary-700`. Checked / indeterminate: `primary-500` fill, dark (`grey-900`) check or dash, 2.6 px stroke. Focus: 3 px `primary-500` 35% ring. Disabled: `grey-50` fill, `grey-200` border, label `grey-400`; disabled + checked `primary-200`. Row 32 px, 10 px gap, label 14 px; whole label is clickable |
| **Radio** | `.form-check-input[type=radio]` | Same box as checkbox but round; checked = `primary-500` fill with a dark centre dot |
| **Switch** | `.form-switch` | 36 × 20 px pill track, white 15 px knob, inset shadow. Off `grey-200` (hover `grey-300`), on `primary-500` (hover `primary-600`). Use for on/off settings that apply at once ("Published only"); label on the left, switch on the right in filter panels |
| **Option row** `.ip-option` | wrapper on `.form-check` | Full-width hit area, radius 8 px, hover `grey-25`; used in filter panels and menus |
| **Collapsible group** `.ip-collapse` | button `.ip-collapse__head` + `.ip-collapse__body` | 1 px `--ip-line` top rule, 44 px header, 14 px / 600 title, count badge (`primary-500` pill, dark 11 px number) when filters inside are on, grey-500 chevron that turns 180°. `aria-expanded` + `aria-controls`. Groups with an applied filter open on load |
| Date / season picker | `NgbDatepicker` + `ip-season-select` | Seasons: Kharif, Rabi, Summer + year |
| **Geo picker** `ip-geo-picker` | dropdown cascade | State › District › Block › Village; search in each level; "Use my location" in field app |
| File upload `ip-file-upload` | `.form-control[type=file]` + drop zone | Drag & drop, file type/size hints, progress, per-file error |
| Range / slider | `.form-range` | Used in scenario modelling; value shown beside it |
| **Toggle chip** `.ip-chip--toggle` | `button[aria-pressed]` | 32 px pill, white, 1 px `--ip-line` border, 13 px. Hover border `primary-600`. Pressed: `primary-100` fill, `primary-500` border, `primary-800` 600 text. Single choice in a small set where space is tight (for filter panels, prefer radio) |
| **Scrollbar** | Global (`_base.scss`) | Slim (10 px) with a rounded thumb inset 3 px, no arrow buttons, transparent track. Light surfaces: thumb `#C5CFC1`, hover `#98A894`, dragging `primary-700`. Page scrollbar sits on a `#F4F6F3` track with a hairline left edge. Dark surfaces (side nav, `.ip-on-dark`, dark cards): thumb white 22%, hover white 40%. Don't set `scrollbar-width` / `scrollbar-color` on components (it overrides this in Chrome); use `scrollbar-width: none` only for swipe rows like tabs and the context bar. |
| **Source label (quiet)** | `<ip-source-badge [quiet]="true">` | For dense grids (key facts): 12 px / 500 grey-600 text with a 13 px icon in the source colour (breeder = caution, field = success, model = review, external = info). Use the chip form only where one source is shown on its own. |
| **Notice banner** | `.ip-notice` + `--warn` / `--danger` / `--info` | White fill, 1 px line border, radius 10, 13 px grey-800 text, no left bar. The tone colours only the icon and the bold lead-in. |
| **Load error state** | Card in place of the content | Red-tint round icon, "X could not be loaded", one line on what failed and what still works, primary **Try again** button that reloads only that data. |
| **Removable chip** `.ip-chip--remove` | `button` | 24 px pill, `primary-100` fill, `primary-800` text, × icon; hover `primary-300`. Shows an applied filter; `aria-label="Remove filter …"` |
| Status chip | `.ip-chip--{status}` | Tint fill + text shade + icon (§2.4); never colour alone |

#### 6.2.2 Input fields

Source: `src/styles/_components.scss` ("Input fields"). Inputs share the button box so they line up in a row: **36 px high, radius 8 px, 1 px `#D5DBD2` border, 14 px text, 12 px side padding.**

| Size | Class | Height | Text | Use |
|---|---|---|---|---|
| Small | `.form-control-sm` / `.ip-input--sm` | 32 px | 13 px | Toolbars, table filters |
| **Medium (default)** | `.form-control` / `.ip-input` | **36 px** | **14 px** | Forms, filter panels |
| Large | `.form-control-lg` / `.ip-input--lg` | 44 px | 15 px | Field app, touch-first screens |
| Textarea | `textarea.form-control` | min 88 px, grows vertically | 14 px | Notes, reasons, feedback |

**Anatomy.** Label above (`.form-label`, 13 px / 600, `grey-800`; required `*` in `danger-text`, "(optional)" in `grey-500`) → field → help text below (`.form-text`, 12 px `grey-600`) or error (`.invalid-feedback`, 12 px / 500 `danger-text` with `circle-alert` icon). 16 px between fields. Wrapper `.ip-input` holds a 16 px leading icon (`grey-500`, turns `primary-700` on focus), the input, an optional suffix (unit, e.g. "q/ha", 13 px `grey-500`) and an optional clear button (22 px round, `grey-50`, pops in when there is text).

| State | Look |
|---|---|
| Default / placeholder | White, `#D5DBD2` border; placeholder `grey-500` |
| Hover | Border `grey-400` |
| Focus | Border `primary-700` + 3 px base-green 35% ring |
| Filled | Text `grey-900`; clear button shows (search) |
| Disabled | `grey-50` fill, `grey-100` border, `grey-400` text, `not-allowed` cursor |
| Read-only | `grey-25` fill, dashed border, text still selectable |
| Invalid (`.is-invalid`) | Border `danger` fill colour; focus ring turns red; error message with icon below |
| Valid (`.is-valid`) | Border `success` fill colour (only after a server check, e.g. SeedID free) |

**Native select** (`.form-select`) uses the same box with a grey chevron 10 px from the right; prefer `ip-select` (§6.2) outside long forms. **Motion:** border and ring fade 150 ms; clear button pops in 150 ms; off with reduced motion.

#### 6.2.1 Selection control states (checkbox · radio · switch)

Source: `src/styles/_components.scss` ("Selection controls"). Checkbox and radio are 18 px; switch is 36 × 20 px with a 16 px knob. Rows are 32 px high with a 10 px gap and a clickable label.

| State | Checkbox | Radio | Switch |
|---|---|---|---|
| Default | White box, 1.5 px `grey-300` border, radius 5 px | White circle, 1.5 px `grey-300` border | `grey-200` track, white knob left, inset shadow |
| Hover | Border `primary-700` + 4 px `primary-500` 12% halo | Same as checkbox | Track `grey-300` + 4 px halo |
| Active (pressed) | Scales to 90% | Scales to 90% | Scales to 95% |
| Focus (keyboard only, `:focus-visible`) | Border `primary-700` + 3 px `primary-500` 35% ring | Same | Same ring around the track |
| Checked | `primary-500` fill and border, dark (`grey-900`) tick, 2.6 px stroke | `primary-500` fill, dark centre dot | `primary-500` track, knob slides right |
| Checked + hover | Fill and border `primary-600` | Same | Track `primary-600` |
| Indeterminate (checkbox only) | `primary-500` fill, dark dash ("some selected") | — | — |
| Disabled | `grey-50` fill, `grey-200` border, label `grey-400`, no hover, `not-allowed` cursor | Same | `grey-100` track, off-white knob |
| Disabled + checked | `primary-200` fill, dark tick | `primary-200` fill, dark dot | `primary-200` track, knob right |
| Invalid (`.is-invalid`) | Border `danger` fill colour, label `danger-text`, red focus ring | Same | — |

**Motion.** Colours and borders fade in 150 ms (ease). Ticking a checkbox or radio pops the mark in over 220 ms (scale 0 → 115% → 100%, spring curve `cubic-bezier(.34,1.56,.64,1)`). The switch knob slides in 220 ms with the same soft overshoot while the track colour fades in 180 ms. Pressing scales the control down for 120 ms. With `prefers-reduced-motion: reduce`, all motion is off and states change instantly.

**When to use.** Radio: one choice from a short list where every option should stay visible (Duration: All / Early / Medium / Late, with the day range as grey hint text). Checkbox: any number of choices (zones, stresses, cropping systems) or ticking rows to compare. Switch: an on/off setting that applies at once (Climate-resilient only, Published only); label on the left, switch on the right.

### 6.3 Navigation

| Component | Spec |
|---|---|
| **Top bar** `ip-top-bar` | Dark BG `#164936`, 56 px. Logo · global search · language switch · notifications (badge count) · help · profile menu. White text/icons. |
| **Context bar** `ip-context-bar` | White bar, bottom border. Crop switch (grey track, two 30 px pills; active = Dark BG fill, white 600 text) on the left; Season, State, District, Block pickers on the right. Every control is **36 px high, radius 8 px, 14 px text** with a 16 px leading icon and a chevron, same as a medium button and `ip-select`. Hover border `primary-600`; open / focus `primary-700` border + 3 px base-green ring, chevron turns 180°. Menu: radius 12 px, 36 px rows, fades down 140 ms. Changes update URL query and all data. Hidden on Admin, Help, profile and settings pages. |
| **Sidebar** `ip-sidebar` | **Dark-nav mode (chosen for hi-fi):** sidebar continues the Dark BG top bar as one L-shape; items 44 px, icon + label, text `rgba(255,255,255,.82)`; **active = base green `#8ACC33` pill with dark text**; hover = white 8%. Content area `#F4F6F2` with a 24 px rounded top-left corner. Light mode alternative: `grey-25` bg, active `primary-100` + `primary-800` text. Items come from `nav.config.ts` filtered by role: Home + the 7 pack sections (Knowledge, Registry, Data, Review, Advisory, Insights, Admin). Exactly one item is active. A "read" tag marks a read-only section for the role. |
| Breadcrumb | `.breadcrumb`; last item is the page title |
| Tabs | `NgbNav` (tabs/underline style) — active underline base green 3 px, text `grey-900` 600 |
| Pagination | `NgbPagination`; with page size selector and "x–y of z" |
| Stepper `ip-stepper` | Numbered steps for wizards (variety submit, batch upload): complete = base green circle + check, current = `primary-700` ring, upcoming = `grey-300` |
| Field app bottom nav | 4 items: Today, Varieties, Feedback, More; 64 px, active base-green indicator |

### 6.4 Data display

| Component | Spec |
|---|---|
| **Page header** `ip-page-header` | Breadcrumb, H1, short description, primary + secondary actions on the right, optional status chip and meta (version, updated by, date) |
| **Card** | `.card`, radius 12, `shadow-sm`, padding 24. Header optional with `primary-25` tint |
| **KPI card** `ip-kpi-card` | Label (14, `grey-600`), value (30/700, tabular), unit, change vs last season (▲▼ with status colour + text), sparkline optional, source badge |
| **Detail page header** `.ip-dhead` | One white card at the top of every detail page. Row 1: back arrow (own column) · title 26 px / 700 Dark BG · status chip · grey tag pill `.ip-dhead__tag` (type or class; chip icons hidden) · actions on the right. Row 2: one-sentence sub line, 14 px grey-600. Row 3: grey info tiles `.ip-dhead__meta` (`#F4F6F2`, 8 px radius): 11 px uppercase grey label, 13 px / 600 value, optional 11 px note (`is-warn` for warnings). Sub line and tiles line up with the title text, not the arrow. Tabs are not inside the header: they are a separate tab bar `.ip-tabs` right under it (see Tab bar). Below 992 px actions wrap under; on phones title 20 px, tiles 2 per row, buttons full width, arrow stays beside the title. Used by Variety profile and Review detail. Source: `_components.scss` "Detail page header". |
| **Tab bar** `.ip-tabs` | Its own white card under the detail page header, one gutter (16 px) below it: 1 px `--ip-line` border, 16 px radius, 48 px high. Tabs are 14 px / 500 grey-600; active is Dark BG 600 with a 3 px `primary-500` bar at the bottom, hover shows a `primary-200` bar. **Sticky:** when the page scrolls it sticks 8 px under the top header (`top: calc(var(--ip-head-h) + 8px)`, z-index 30, below the header's 45 and above the decision bar's 20), with a page-coloured band behind it so content never shows above it. `--ip-head-h` is set by the shell from the header's real height, so it works at every width; other sticky panes on detail pages sit under the tab bar (`--ip-head-h` + 56 px + gutter). Scrolls sideways on small screens (no scrollbar). A count badge can follow the label ("Your edits 2"). Source: `_components.scss` "Tab bar". |
| **Back arrow** `.ip-back` | Every detail page (one that opens from a list, e.g. Variety profile, Review detail) starts its title row with a back arrow: 36 px square, 10 px radius, grey `#F4F6F2` box, Dark BG arrow-left 18 px, `primary-100` on hover. It links to the list the page opens from (not browser history) and is labelled "Back to <list>" for hover and screen readers. Detail pages have no breadcrumb. Source: `_components.scss` "Back arrow". |
| **Data table** `.ip-table` | Sits inside a card with 20 px side and bottom padding, no line under the toolbar. Fixed layout, columns equal width unless content needs more (name, tags, status). **Header:** one Dark BG (`#164936`) bar, 44 px high, 8 px rounded ends, white 12 px / 600 uppercase labels (+0.02em) including units ("YIELD Q/HA"), thin white 16% dividers between columns, all labels left-aligned except Status and Action (centred). **Rows:** 48 px, no row lines, 4 px gap between rows (and under the header) so ticked rows stay separate; even rows banded `#F3F6F2`, 8 px rounded ends. **Row states:** hover `#EAF0E8` (neutral, one step darker than the band); selected (ticked) `primary-50` with a 3 px base-green bar on the left edge; selected + hover `#EAF6DA`. On hover and selected rows, chips and tags turn white with a faint outline so they never blend into the row. Colours fade 150 ms. **Cells** (all Dark BG text): name `.cell-name` 13 px / 600 (link); secondary line `.cell-sec` 12 px / 400 grey-600 uppercase ("IP-PP-0142 · VARIETY"); values `.cell-val` 13 px / 600 uppercase +0.04em ("180 DAYS", "5,120 Q"), left-aligned; empty = grey "—"; warnings in `warning-text`; extra detail (claim yield, seed note) goes in the cell tooltip, not a second line. **Chips in tables:** 24 px tinted pills, 12 px / 500, no icon; tags `primary-100` / `primary-800`, at most 2 + "+N"; status chips keep their tone. **Action column:** every list table ends with an "Action" column (centred, about 5.25–5.75 rem) holding one small outline button per row, `.btn.btn-sm.btn-outline-brand.ip-table__act`, 30 px high, 13 px text, white on hover and selected rows. The label says what it does: "View" for a record (Varieties list → profile), "Review" for work (Review queue → Review detail). The row and its name link still open the same page. Below 1200 px → stacked cards (no Action button; the card title is the link). **Comparison tables** (Compare drawer) use the same class: variety names in the header bar in their own case, white 70% SeedID below, grey row labels on the left, rows grow with content, best value per row `primary-100` with `primary-800` 600 text. Every new table in the app uses `.ip-table`. Source: `_components.scss` "Data table". |
| **Compare panel** (Varieties) | Wide side panel. Top: one card per variety (`#F4F6F2` fill, no border, 12 px radius; tags and status chip on white inside it; name link, SeedID, type and climate-resilient tags, status, × to drop it; panel closes below 2), sticky while scrolling. Then three groups with small uppercase headings — **Performance** (field yield vs claimed: solid bar over a dashed claim bar; suitability /100; maturity days), **Protection** (resists, tolerates as tags; a tag not shared by all is tinted green, legend in the footer only when one exists), **Fit and seed** (zones as a dotted list; Sathi seed, orange + "Short of need" flag). Winner per row gets a lime **Best** / **Earliest** badge and a darker bar. Rows split by hairlines. No label column: each row's label (13 px / 600 + grey hint on the same line) sits above its values, so every value column lines up under its variety card at all widths. **Pros and cons** (first group): a **Strengths** row and a **Watch-outs** row, one tinted box per variety (strengths `primary-50` with a lime check badge; watch-outs `warning-tint` with a warning badge; none = `#F4F6F2` "No watch-outs"), uppercase count heading ("3 STRENGTHS"), dotted list; boxes in a row stretch to equal height. Items are worked out from the figures: highest yield, best fit, earliest, close to claim, climate-resilient, extra resistance / seed short, below claim by 20%+, no field results, not scored, longest, missing resistance, not approved. |
| **Status chip** `ip-status-chip` | Pill, tint bg, text shade, icon (see §2.5) |
| **Source badge** `ip-source-badge` | Small chip (§2.6) with tooltip: source name, date, link to lineage |
| **Version tag** | `v3.2 · 12 Nov 2026` in monospace caption |
| **Variety card** `ip-variety-card` | Name, SeedID, crop icon, maturity days, yield (claimed vs validated), resistance chips, zones, status; actions: View, Compare |
| **Comparison table** | Sticky first column (attribute), up to 4 variety columns, best value highlighted with `primary-100` |
| **Lineage timeline** `ip-lineage-timeline` | Vertical timeline: event, actor, date, source; links to versions |
| **Diff viewer** `ip-diff-viewer` | Side-by-side or inline; removed `danger-tint` with strike, added `success-tint`; field-level diff for structured records |
| **Evidence panel** | List of citations (publication, trial, dataset) with source badges, open-in-new |
| **Description list** | `dl.row` for profile attributes; unit always shown |
| **Calendar** `ip-crop-calendar` | Gantt-style crop stages by week/month for the season; stage colour from primary scale |
| Accordion | `NgbAccordion` for PoP stages, FAQs |
| Tooltip / popover | `NgbTooltip`, `NgbPopover` — never the only place for essential info |
| Avatar | Initials circle, `primary-100` bg, `primary-800` text |

### 6.5 Maps and charts

| Component | Spec |
|---|---|
| **Map** `ip-map` (OpenLayers) | Base map (light, low-detail), boundary layers, thematic layers (suitability, zones, rice fallow, risk). Controls: zoom, layer switcher, legend, fullscreen, "reset to context". Selected area: base-green 2 px outline + `primary-500` 25% fill. Click → side panel with details. Always has a "View as table" alternative. |
| **Legend** | Labelled swatches, units, source and date |
| **Chart** `ip-chart` (ECharts) | Theme from tokens; Roboto 12–14 px; gridlines `grey-100`; series per §2.7; direct labels where possible; tooltip with units; "Download data (CSV)" in menu. Types used: bar, stacked bar, line, area, scatter (claim vs CCE), heatmap, choropleth, gauge (risk index). |

### 6.6 Feedback

| Component | Spec |
|---|---|
| Alert | `.alert` using status tint + text shade + icon; dismissible when non-critical |
| Toast | `NgbToast`, bottom-right (desktop) / top (mobile), 5 s, pause on hover |
| Modal / confirm `ip-confirm-dialog` | `NgbModal`; destructive actions use Danger button and repeat the object name |
| Offcanvas | `NgbOffcanvas` for filters on mobile, mobile sidebar, detail drawers |
| Progress | `.progress` base green; ingestion jobs show % and step |
| Spinner | `.spinner-border` `primary-700`, only for < 1 s actions; otherwise skeletons |
| **Skeleton** | `grey-100` blocks with shimmer (off under `prefers-reduced-motion`) |
| **Empty state** `ip-empty-state` | Simple line illustration, title, one-line help, primary action |
| **Error state** | What happened, what to do, retry button, reference ID |
| **No-access state** | Lock icon, which role is needed, contact admin link |
| **Offline banner** (field app) | `caution` tint: "You're offline. 3 reports will send when you reconnect." |
| "Sample data" marker | Small `neutral` chip in page header during prototype phase |

### 6.7 Composite patterns

| Pattern | Used in |
|---|---|
| **Filter panel** `ip-filter-panel` — left column on desktop, offcanvas on mobile; applied filters as removable chips; "Clear all"; result count | Registry, review queue, feedback, data hub |
| **List + detail drawer** | Review queue, validation issues, feedback |
| **Wizard** — stepper + form + sticky footer (Back / Save draft / Next) | Variety submit, batch upload, advisory composer |
| **Review workspace** — 3 columns: item list · diff/content · evidence + comments; sticky decision bar (Approve / Return / Reject) | Review |
| **Map workspace** — map 2/3 + side panel 1/3 with layers, results and actions | Suitability, planning, risk |
| **Dashboard** — KPI row (4) → main chart + map → tables | Home, planning, performance |
| **Channel preview** — SMS (160-char counter), VISTAAR card, PDF thumbnail side by side | Advisory composer |

---

## 7. Content and voice
- Plain, specific, respectful. "Seed demand for Kharif 2026" not "Seed demand analytics module".
- Sentence case for all labels, buttons and headings.
- Units always shown: **q/ha**, **ha**, **days**, **kg/ha**, **mm**; Indian number grouping for large numbers (1,16,00,000) with `en-IN` locale.
- Dates: `12 Nov 2026`; season: `Kharif 2026`.
- Crop names: "Pigeon pea (Arhar/Tur)" and "Black gram (Urad)" on first use; short form after.
- Error messages say what happened and what to do.

## 8. Accessibility summary

| Pair | Ratio | Allowed for |
|---|---|---|
| `grey-900` on white | 17.6:1 | All text |
| `grey-600` on white | 5.74:1 | Muted text (lightest allowed) |
| `primary-700` on white | 5.03:1 | Links, small text |
| `primary-800` on `primary-100` | 7.76:1 | Active nav, tags |
| `grey-900` on base green | 9.01:1 | Primary button text |
| White on base green | 1.95:1 | ❌ Never |
| White on `primary-800` | 8.83:1 | Text on dark green |
| White on Dark BG | 10.29:1 | Top bar, hero |
| Base green on Dark BG | 5.28:1 | Accents on dark |
| `grey-500` on white | 4.0:1 | Icons, input borders, large text only |

### Progress timeline (vertical)
`.ip-steps` (inside `.ip-steps-wrap`) in `_components.scss`: a horizontal row of step cards on a rail, the Lifecycle tracker pattern; under ~44rem wide it turns vertical, for an item's history (Review detail > History). Icon node per step; done = green node with a tick and a green rail, current = dark node with a ring, a "Now" tag and a light green tile, pending = grey with "Not started". Steps run oldest first and end with what happens next (second approval, goes live). Sent back and rejected steps use the warning and danger tints. Tags and "On approval this will update" are hidden on the History tab.

### Context in the Filters panel
On Varieties list (9) and Review queue (21) the top context bar is hidden. Crop, season, state, district and block sit at the top of the Filters panel instead (`.ip-fctx`: crop segment, then `<ip-context-pickers [stacked]="true">`), so every filter is in one place. They still set the app-wide context. Both pages use the same two-option crop switch (no "Both"); the queue shows no note about the other crop. Variety profile and Review detail hide the bar too (one record, no context needed); every other page keeps it.

### Toast messages
One system for the whole app: `ToastService` (`core/toast/toast.service.ts`) and `<ip-toast-host>` placed once in the root component. Styles: `.ip-toast` in `_components.scss`.
- **Look:** white card, 1px line border, 12px radius, soft shadow. A 36px icon tile in the status tint, then a 14/600 title, an optional 13px grey line, an optional underlined action (Undo, Retry), and a close ×. A 3px timer bar in the status colour runs along the bottom.
- **Kinds (status tokens):**
  - success (circle-check, green): saved, approved, link copied.
  - info (info, blue): neutral news.
  - warning (triangle-alert, orange): done, but someone has to act (sent back).
  - danger (circle-x, red): failed or rejected, `role="alert"`.
  - soon (hourglass, purple): a screen that is planned but not designed yet.
- **Place:** bottom right, 24px from the edges, 360px wide, with the newest nearest the corner. On phones it sits at the bottom, full width with 12px margins.
- **Behaviour:**
  - At most 3 at a time; the newest sits nearest the corner. A repeat of the same title replaces the old one.
  - Toasts close themselves after 5 s, or 8 s for errors and toasts with an action. Hover or keyboard focus pauses the timer.
  - Toasts slide in over 0.22 s, and there is no animation when reduced motion is set.
- **Coming soon:** a screen that is planned but not built has no link. Its side menu row, section page card and buttons (Register variety, "Open at page" in Review detail) are plain `<button>`s that call `toasts.soonScreen(section, no)` and show "Coming soon: {screen} is planned for {P1/P2}", leaving the page as it is. Only a typed `/{section}/screen/{no}` URL still reaches the route; it lands on the section page with the same toast.
- **Writing:** the title says what happened in 1 to 3 words ("Approved", "Link copied"). The line says what follows or who was told. No exclamation marks.

### Column chart hover (shared)
`.ip-ccol` / `.ip-ctip` in `_components.scss`, taken from the Home yield chart and used by Home and Review detail > Evidence.
- **Hover or focus on a column:**
  - The column gets a light green wash, and the bars keep their colour.
  - A white tooltip card with an arrow opens above the bars.
- **Card contents:**
  - A head with the name and its context (area, or plots and crop-cuts).
  - One value tile per series, each with its legend key and a large value.
  - One gap bar per series, each with a −x% pill. The pill turns caution-coloured at 20% or more.
- **Narrow screens:** under 1200px the edge columns (`.ip-ccol--first` / `--last`) pin their tooltip to the inner side.

### Draft and sources: showing what happened
- **Column labels:** above the field list, "Field · What the AI read (and what the profile says today) · Found in". They are hidden on phones.
- **Change tag** under each value, for record fields (`DraftField.before`):
  - **New:** not on the profile yet.
  - **Updates:** the line also shows "Profile today: …".
  - **No change:** matches the profile.
- **Source chips** say "Page N", with the document number badge that matches the document pills.
- **Viewer ("Where it was read")** shows a real page:
  - A running head, the section heading, and the text around the passage (`Citation.section/before/after`).
  - A table with the source row highlighted (`Citation.table`).
  - A "Page N of M" foot.
  - A Scanned badge for OCR documents (`ReviewSource.scanned`).
  - The caption reads "The AI read <value> from the highlighted line/row".
- **No stored page text:** the viewer shows the other passages cited from the same page, plus "Rest of the page is not shown here". It never shows placeholder bars.

## Public zone: landing page (screen 61)
The route is `/`, with its own `PublicShell` layout: no side menu and no context bar. The secure app is unchanged at `/home` and beyond. The section order and overall feel follow the two reference pages the user supplied (Agriswara, NaturaX). The colours, Roboto font, tokens and components are IntelPulse's.

**Aligned with the proposal (2026-12-14).** The content follows `IntelPulse ICRISAT Proposal-v2.pdf`:
- **Framing:** a national DPI for pulses; phase 1 is pigeon pea and black gram in selected clusters. No KBK or Odisha framing: the pilot area is for ICRISAT to name.
- **Owner line:** "Department of Agriculture & Farmers Welfare, Government of India, with ICRISAT" (to confirm), because DA&FW hosts the platform and owns the code (p.26, p.28).

**Section polish (2026-12-14):**
- **Knowledge from:** 5 tiles, each with an icon, a name and a subline.
- **Statement:** followed by 3 highlight cards: one SeedID, validated by scientists, open by design.
- **Pillars:** a list beside a sticky picture card. The row crossing the middle of the screen becomes active: a green rule, a dark number and full-strength text. The picture crossfades to that pillar and shows a caption and dots. On tablet and phone the picture sits inline instead.
- **Capabilities:** an image bento with tiles in a 2-1-1 / 1-1-2 pattern. Text sits on a dark gradient for contrast, and each tile has an icon chip.
- **Numbers band:** glass cards over a crop-row texture. Numbers align at the top and ranges stay on one line, with a small unit.
- **News:** one lead story with two side stories.
- **FAQ:** a dark "Still have a question?" card in the side column.

**Page grid:** every public section, plus the header and footer, uses `.pwrap`: full width with side margins of `clamp(1.125rem, 6.77vw, 8.125rem)`. That is 130px at 1920, about 97px at 1440 and about 25px on a phone. There is no centred max-width box; long text such as the statement runs the full width.

**Layout, top to bottom**
1. **GIGW strip:** the DA&FW / ICRISAT owner line, Screen reader access, and A− / A / A+ text size. Text size scales the root font size. The strip collapses once the page scrolls.
2. **Header:** logo, About · How it works · Varieties · Developers · Help, EN/हिं, Request access (outline), Sign in (lime). It is transparent over the hero and turns white with blur after 24px of scrolling. Under 1100px the menu moves into a ☰ panel.
3. **Hero slider** (`ip-hero-slider`), 3 slides:
   - "Digital Public Infrastructure for pulses" (vision)
   - "Right seed for right land" (benefits)
   - "Validated by experts" (Component 3)
4. **Knowledge from:** ICAR · SAUs · ICRISAT · KVKs · publications (proposal 4.5).
5. **Statement** (vision): the words darken as you scroll.
6. **Five strategic pillars** (4.1): numbered editorial rows with the pillar, its [tag], text, point chips and an image. Pillar 3 is marked "scope to confirm", since the presentation calls it optional.
7. **Who benefits** (4.2): a For farmers / For government / For the ecosystem accordion in the reference's "Benefits" style, then **What IntelPulse does**, 6 capability cards that follow the proposal modules without module numbers.
8. **Numbers band:** figures from the proposal only: 2 crops, 5 pillars, 11–12 M ha of rice fallows (shown as is, since it's a range) and 8 linked systems.
9. **How it works:** the knowledge supply chain (ingest → harmonise by AI → validate by experts → knowledge products) as 4 sticky stacked cards.
10. **Connected to India's agricultural DPI** (4.3, 4.4, 7.2, 11):
    - A SeedID hub with 8 systems on an ellipse, linked by flowing dashed lines: Farmer, Farm and Crop registries, Sathi, Bharat-VISTAAR, KrishiDSS, DGCES, KrishiMapper. On phones it becomes a list.
    - A lifecycle strip: Breeding → Certification → Production → Distribution → Adoption.
    - A trust row: sovereign hosting, public governance, lineage and audit, open standards.
11. **Varieties in the registry:** a forest-green card track. Each card shows the "Suited to" zones, resistance, whether it is climate-resilient, and the seed status band.
12. **What's new**, **FAQ** (6 questions, including what IntelPulse is and who owns the data), **CTA banner** and **footer**.

Every link to a screen that isn't built yet (62–66) shows the Coming soon toast (`features/public/public-screens.ts`). Sign in goes to `/home` (prototype only, since screen 1 isn't built).

**Motion rules**
- **One curve and one distance:** `cubic-bezier(.22, 1, .36, 1)`; reveals rise 1.5rem over .7–.9s, staggered 90–120ms.
- **Scroll:** native only, with no smooth-scroll library. In-page links use `scrollIntoView({behavior: 'smooth'})` and then move focus to the section.
- **Enter reveals** (`ipReveal`): time-based, once, via IntersectionObserver.
- **Scroll-linked effects** use CSS scroll-driven animations (`animation-timeline: scroll()/view()`), which run off the main thread. They cover the hero parallax, statement words, stacked cards and CTA parallax. Each is behind `@supports ((animation-timeline: scroll()) and (animation-range: 0% 100%))`; without support the content simply shows in its final state.
- **Reduced motion:** no autoplay (the slider starts paused), no zoom, parallax or reveals, counters show their final value, and in-page jumps are instant.
- **Slider (WCAG 2.2.2):** a visible pause/play button. It also pauses on hover, on keyboard focus and when the tab is hidden. `aria-live` is polite only while paused. Inactive slides are `inert`. It supports swipe (touch or pen, more than 48px) and the arrow keys.

**Placeholders to replace:** the field artwork (`public/img/landing/*.svg`, generated illustrations, to be swapped for ICRISAT photos as WebP/AVIF under about 150 KB), the support email, the owner line (to confirm), and the sample news items.
