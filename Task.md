# Tasks — IntelPulse Frontend UI/UX Phase

> Scope: UX, UI design and the Angular 21 + Bootstrap 5.3.9 clickable prototype with mock data. No backend.
> Status key: `[ ]` to do · `[~]` in progress · `[x]` done · `[!]` blocked
> Owner key: **UX** designer · **FE** frontend dev · **BA** business analyst · **ICR** ICRISAT
> Screen IDs refer to `UX-InformationArchitecture.md` §5.

---

## Phase 0 — Discovery & documentation
- [x] T0.1 Read and analyse proposal v2 and technical presentation v2 — UX
- [x] T0.2 Personas & IA visual page (published artifact) — UX
- [x] T0.3 Project docs: PRD, Architecture, Rules, Design, UX-IA, Task, Memory — UX
- [ ] T0.4 Review docs with AMNEX PM / BA; record feedback in `Memory.md` — UX, BA
- [ ] T0.5 Stakeholder interviews (1 per persona type, 6–8 total) to validate personas — UX, ICR
- [ ] T0.6 Run the ICRISAT validation workshop and get answers to A1–E5 (UX pack Workshop Pack) — BA, ICR
- [x] T0.9 Review the UX pack (`UX/UX-Review.md`) — UX · 2026-12-10
- [x] T0.10 Realign PRD, Architecture, Design, UX-IA and the prototype to the UX pack's 7-section IA — UX · 2026-12-10
- [ ] T0.11 Fix the contradictions left in the UX pack .docx files (`UX/UX-Review.md` §2–3) — UX
- [x] T0.12 Master Admin role (all sections and screens) + expandable side menu listing every pack screen + planned-screen page — UX · 2026-12-10
- [ ] T0.13 Confirm with ICRISAT whether a real super-admin role is wanted, and its audit rules — BA, ICR
- [ ] T0.7 Obtain sample datasets for realistic mocks (variety list, PoP PDFs, district boundaries) — BA, ICR
- [ ] T0.8 Confirm seed registry field list (Workshop Pack D1 draft) — BA, ICR

## Phase 1 — Design foundations
- [ ] T1.1 Confirm palette hex values against source design file — UX
- [ ] T1.2 Figma: tokens (colour, type, spacing, radius, shadow) as variables — UX
- [ ] T1.3 Figma: Bootstrap-based component library (Design.md §6), all variants & states — UX
- [x] T1.4 Icon set: Lucide (2 px line, round ends), via `ip-icon` — UX · 2026-12-10; crop icons (pigeon pea, black gram) still custom, to do
- [ ] T1.5 Empty-state illustrations (5): no data, no results, all caught up, offline, no access — UX
- [ ] T1.6 Accessibility check of tokens (contrast table in Design.md) — UX

## Phase 2 — Wireframes (low-fi)
> Screen order and numbers now follow UX pack Step 5 and the Step 3 inventory (screens 1–67). Codes below (HOME-01, REG-01…) are kept for history; map them with `UX-InformationArchitecture.md` §6.
- [ ] T2.1 App shell: top bar, context bar, sidebar per role, mobile off-canvas — UX
- [ ] T2.2 HOME-01 dashboard × 6 role variants — UX
- [ ] T2.3 Registry: REG-01, REG-02 (all tabs), REG-03, REG-04 wizard, REG-08 — UX
- [ ] T2.4 Review: REV-01, REV-02, REV-04 — UX
- [ ] T2.5 Advisories: ADV-01, ADV-02, ADV-03 — UX
- [ ] T2.6 Data hub: DATA-01 – DATA-04 — UX
- [ ] T2.7 Field app: FLD-01 – FLD-05 (360 px) — UX
- [ ] T2.8 Suitability & planning: SUIT-01–03, PLAN-01–03, PLAN-05, PLAN-08 — UX
- [ ] T2.9 Performance: PERF-01–04 — UX
- [ ] T2.10 P2 screens (integrations, admin, risk, catalogue, developer portal) — UX
- [ ] T2.11 Wireframe walkthrough with ICRISAT; sign-off (milestone M-2 input) — UX, ICR

## Phase 3 — Hi-fi UI design
- [~] T3.1 Hi-fi for all P1 screens, desktop (1440) + tablet (768) — UX · batch 1 done: shell with role switcher, Planning dashboard (35) as Planner/Leadership home, Varieties (9), Variety profile (10) Overview, Review queue (21), Review detail (22) with recommendation tags, CCE evidence and approval notifications, section landing pages + no-permission state
- [~] T3.2 Hi-fi mobile screens (360, 412) — UX · Extension home, mobile variant (2) done
- [ ] T3.3 Hi-fi P1 screens — UX
- [ ] T3.4 All states per screen: loading, empty, error, no-access, offline — UX
- [ ] T3.5 Hindi layout check on 10 key screens — UX
- [ ] T3.6 Dark-mode pass on shell + 5 key screens (P2) — UX
- [ ] T3.7 Clickable Figma prototype for J1–J3 — UX

## Phase 4 — Frontend setup (Angular + Bootstrap)
- [x] T4.1 Create Angular 21 workspace (standalone, strict, SCSS, routing) — FE · done 2026-12-10 in `intelpulse-web/`
- [ ] T4.2 Install Bootstrap 5.3.9 (Sass), ng-bootstrap 21, @popperjs/core, @angular/localize, Lucide icons — FE
- [ ] T4.3 `_tokens.scss` + `_bootstrap-overrides.scss` from Design.md §5; CSS custom properties — FE
- [ ] T4.4 Self-host Roboto + Noto Sans Devanagari — FE
- [ ] T4.5 Folder structure per Architecture.md §3 — FE
- [ ] T4.6 ESLint, Prettier, Stylelint, Husky pre-commit — FE
- [ ] T4.7 Storybook for Angular — FE
- [ ] T4.8 ngx-translate with `en.json`, `hi.json` — FE
- [ ] T4.9 Mock interceptor + fixtures + scenario switcher (normal / empty / error / slow) — FE
- [~] T4.10 Mock auth + role switcher + `ipCan` directive + route guards — FE · role switcher, `SessionStore`, role-filtered menu and no-permission state done; guards and `ipCan` pending
- [ ] T4.11 Context store with URL sync — FE
- [ ] T4.12 Playwright + axe-core setup — FE

## Phase 5 — Shared component library (`ip-*`)
- [ ] T5.1 Button, icon, link — FE
- [ ] T5.2 Form controls: input, select, typeahead, checkbox/switch, file upload, season select, geo picker — FE
- [ ] T5.3 Navigation: top bar, context bar, sidebar, breadcrumb, tabs, stepper, pagination — FE
- [ ] T5.4 Data display: page header, card, KPI card, status chip, source badge, version tag — FE
- [ ] T5.5 `ip-data-table` (sort, select, column chooser, responsive cards) — FE
- [ ] T5.6 `ip-filter-panel` with chips — FE
- [ ] T5.7 Feedback: alert, toast, confirm dialog, skeleton, empty/error/no-access states — FE
- [ ] T5.8 `ip-map` (OpenLayers) with layer switcher + legend — FE
- [ ] T5.9 `ip-chart` (ECharts) with token theme — FE
- [ ] T5.10 `ip-diff-viewer`, `ip-lineage-timeline`, `ip-crop-calendar`, `ip-variety-card` — FE
- [ ] T5.11 Storybook stories + unit tests for all of the above — FE

## Phase 6 — Prototype screens (P0 first)
- [ ] T6.1 Shell + login + role switcher + 404 — FE
- [ ] T6.2 HOME-01 (role variants) — FE
- [x] T6.3 REG-01 variety list — FE (frontend with mock data, 2026-12-10)
- [ ] T6.4 REG-02 variety profile (8 tabs) — FE
- [ ] T6.5 REG-03 compare — FE
- [ ] T6.6 REG-04 submit wizard — FE
- [ ] T6.7 REG-08 PoP library — FE
- [ ] T6.8 REV-01 queue + REV-02 workspace + REV-04 versions — FE
- [ ] T6.9 ADV-01, ADV-02 composer, ADV-03 PoP generator — FE
- [ ] T6.10 DATA-01 – DATA-04 — FE
- [ ] T6.11 Field app FLD-01 – FLD-04 — FE
- [ ] T6.12 Global search + notifications — FE
- [ ] T6.13 P1 screens: SUIT-01–03, PLAN-01–03, PLAN-05, PLAN-08, PERF-01–04, ADV-04–06, DATA-05–06, REG-05–07 — FE

## Phase 7 — Validation & handover
- [ ] T7.1 Usability test: 5–6 participants, tasks from J1–J3, measure against PRD §4.2 — UX
- [ ] T7.2 Accessibility audit (axe + manual keyboard + screen reader spot checks) — UX, FE
- [ ] T7.3 Iterate on findings — UX, FE
- [ ] T7.4 E2E tests for J1–J3 — FE
- [ ] T7.5 Handover: Storybook link, Figma, TypeScript models as API contract draft, screen-to-API mapping — UX, FE
- [ ] T7.6 Demo to ICRISAT; sign-off — UX, ICR

---

## Backlog / change requests (not in current scope)
- Farmer-facing app (depends on D2)
- Public catalogue build (depends on D1)
- Real Keycloak integration, real APIs (M-3 onward)
- Service worker / true offline sync (field app)
- Additional languages beyond EN + HI
- Developer portal build
