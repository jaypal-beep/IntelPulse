# Memory — IntelPulse Frontend UI/UX

> Running project log. Update at the end of every working session (see `Rules.md` §1.3). Newest entries on top in each section.

---

## Current status
**Phase 3 — hi-fi UI as Angular code; realigned to the UX pack** (as of 2026-12-10)

- Source documents analysed: `IntelPulse ICRISAT Proposal-v2.pdf` (30 pages) and `Technical Presentation-v2.pdf` (55 pages).
- Personas & IA visual page published (private): https://claude.ai/artifact/HxtPgntC6Uh3M2br9WuUXh (source: `intelpulse-personas-ia.html`).
- Project docs created in the project folder: `PRD.md`, `Architecture.md`, `Rules.md`, `Design.md`, `UX-InformationArchitecture.md`, `Task.md`, `Memory.md`.
- Phase scope: **frontend UI/UX only** — Angular 21 + Bootstrap 5.3.9 prototype with mock data.
- Hi-fi design canvas (private): https://claude.ai/artifact/FAnG9uSCmFuUZosDFYwg8Y — source in `design/canvas/project/`. Screens: Home (state officer), Variety list, Variety profile (ICPL 87119), Field app Today (390 px).
- **Local Angular app** in `intelpulse-web/` (user chose local code over the canvas; canvas is no longer used): shell, Home, Variety list (working filters/sort/compare), Variety profile, Field Today, with mock JSON. Runs with `npm start` at http://localhost:4200, checked in the browser on desktop (1440) and mobile (375) with no console errors.
- **UX pack in `UX/` is the master IA** (user decision 2026-12-10): Home + 7 sections (Knowledge, Registry, Data, Review, Advisory, Insights, Admin), 5 roles + Leadership, 67 numbered screens. Review in `UX/UX-Review.md`. PRD, Architecture, Design, UX-IA and the app are realigned.
- App now has a role switcher (profile menu, all 6 roles, each lands on its own home), role-filtered menu, section landing pages listing every pack screen, and a no-permission state.
- Next: P1 screens in Step 5 order: Review queue (21) and detail (22), Register variety (12), My submissions (19), Knowledge library (5).

## Key facts and decisions
| Date | Item |
|---|---|
| 2026-12-09 | Frontend framework **Angular** comes from the proposal's tech stack. **Bootstrap (latest = 5.3.9)** chosen by the team as the UI framework. |
| 2026-12-09 | Versions checked on npm: Angular 22.3.2, Bootstrap 5.3.9, ng-bootstrap 21.0.0 (peers Angular ^22), Bootstrap Icons 1.13.2, OpenLayers 10.11.0, ECharts 6.1.0, ngx-echarts 22.0.0, ngx-translate 18.1.0. |
| 2026-12-09 | Use **ng-bootstrap** instead of Bootstrap's JS bundle; **OpenLayers** for maps (GeoServer/OGC); **ECharts** for charts; **ngx-translate** for runtime language switch. |
| 2026-12-09 | Palette taken from the supplied image (hex values sampled from the pixels). Base primary `#8ACC33`, Dark BG `#164936`. |
| 2026-12-09 | **Base green fails with white text (1.95:1).** Primary buttons use dark text `#191919` (9.01:1). Links use `primary-700 #537A1F` (5.03:1). |
| 2026-12-09 | Status text and tint shades derived from the image's status colours to pass 4.5:1 (see `Design.md` §2.4). |
| 2026-12-09 | Font changed to **Roboto** (+ Roboto Mono for IDs, Noto Sans Devanagari for Hindi) at the user's request; docs updated. |
| 2026-12-09 | Visual direction for hi-fi: Dark BG `#164936` L-shaped shell (top bar + sidebar), content on `#F4F6F2` with a rounded top-left corner, lime `#8ACC33` for the active nav item and primary buttons. |
| 2026-12-09 | Org default design system (AndPayments) not used; the project's own palette applies. |
| 2026-12-10 | **UX pack is the master IA.** Our 10 work areas and 6 personas are replaced by the pack's 7 sections and roles. Screen references use pack numbers. |
| 2026-12-10 | **Status list:** Draft, Validating, In review, Changes requested, Approved (not yet synced), Published, Superseded, Retired, Rejected. Approved = info tone, Published = success. |
| 2026-12-10 | **CCE is crop-level only:** shown as a district marker, never as a variety's yield (Workshop B6). Variety field yield = AICRP trials + FLDs. |
| 2026-12-10 | Role switcher in the profile menu (Workshop A7); role kept in sessionStorage for the prototype. |
| 2026-12-10 | **Side menu is three levels** (L1 section → L2 group → L3 screen). L2 groups are our proposal, not in the pack; listed in UX-IA §10, to confirm with ICRISAT. Groups defined in `core/nav/sitemap.ts`. |
| 2026-12-10 | **Master Admin role added** (user's request): sees every section and screen, default role in the prototype. Not in the UX pack (Platform Admin is closest); to confirm with ICRISAT. Side menu sections now expand to list all pack screens; unbuilt ones open `/{section}/screen/{no}`. |
| 2026-12-10 | **Icons switched to Lucide** (user's choice): 24 px line icons, 2 px stroke, round ends. `lucide` 1.89.0 rendered by the shared `ip-icon` component; Bootstrap Icons removed. Shell redesigned: sticky full-height sidebar (collapsible) and white sticky header + context bar. |
| 2026-12-10 | Matching libraries for Angular 21: ng-bootstrap **20.0.0**, ngx-echarts **21.0.0** (not yet installed). |
| 2026-12-10 | **Angular 21.2 LTS** (not 22) so the app runs on the PC's Node 24.14; TypeScript 5.9.3. Upgrade to 22 later with `ng update` once Node ≥ 24.15. |
| 2026-12-09 | User does not want the design canvas; design continues directly as Angular code in `intelpulse-web/`. Node ≥ 24.15 required. |
| 2026-12-09 | Proposed (not confirmed): public catalogue yes, no farmer app in phase 1, persistent Crop · Season · Geography context bar. |

## Completed tasks
- [x] T0.1 Analysed both source PDFs, including image-only infographic pages — 2026-12-09
- [x] T0.2 Personas & IA visual page published — 2026-12-09
- [x] T0.3 All seven project docs written — 2026-12-09
- [x] Hi-fi batch 1 on design canvas: app shell, HOME-01 (officer), REG-01, REG-02 Overview, FLD-01 — 2026-12-09

## In progress
- [~] T0.4 Team review of the docs — waiting for feedback
- [~] T3.1 / T3.2 Hi-fi screens — batch 1 done, batch 2 (journey J1) next

## Blocked / decisions needed
| # | Item | Waiting on |
|---|---|---|
| A1–E5 | 40 workshop questions (UX pack Workshop Pack) | ICRISAT validation workshop |
| — | Contradictions inside the UX pack .docx files (`UX/UX-Review.md` §2–3) | UX author |
| — | "Mint" swatch of the Krishi-DSS look not yet in our palette | Design lead |
| — | Seed registry attribute list missing from proposal (referenced but never given) | ICRISAT + AMNEX BA |
| — | Build timeline conflict: proposal says 3-month development (27 months total), presentation says 6 months (30 months) | AMNEX PM |
| — | Module numbering: two "Module 4"s (9 modules) vs "all 8 modules" in milestone M-4 | AMNEX PM |
| — | Palette hex values sampled from an image; confirm against the Figma source | Design lead |

## Known document issues (source PDFs)
- Pillar 3 is marked "Optional" in the presentation only.
- Presentation typos: Pillar 3 sub-items all lettered "A"; "RBCA" for RBAC; "Odisha KBK reason" for region.
- Market/price analytics (distress-sale advisories) appear in the workflow infographic but have no module.

## Session log
| Date | Summary |
| 2026-12-10 | Reviewed UX pack; realigned docs and app to its 7-section IA (role switcher, section pages, no-permission state, status list, CCE fix). Checked in browser, no console errors. |
|---|---|
| 2026-12-10 | Varieties list (screen 9) finished: crop from context bar, zone / duration / stress tolerance / climate-resilient / cropping system filters kept in the URL, compare panel, CSV export, data sources line, Home-style cards; cards below 1200px, filter sheet; context bar hidden on Admin/Help/profile/settings. |
| 2026-12-10 | Home (planning dashboard) aligned with proposal, presentation and UX pack: planner-only tasks, yield vs breeder claim uses CCE data, 6 state KPIs with change vs last season (incl. scheme performance, rice fallow), Odisha district map with district side panel, data dates on every card; responsive check 375–1600. |
| 2026-12-09 | Hi-fi batch 1 designed on a canvas in Roboto: shell, Home, Variety list, Variety profile, Field app Today. |
| 2026-12-09 | Read both PDFs; published Personas & IA page; created PRD, Architecture, Rules, Design, UX-IA, Task and Memory docs for the frontend UI/UX phase. |
| 2026-12-10 | Varieties list: removed "Save this view" and "Open saved view" (not in the UX pack; filters already live in the URL, so a bookmark or shared link restores the view). Export list is the only header action. |
