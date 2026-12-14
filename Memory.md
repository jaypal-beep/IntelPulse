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
| 2026-12-10 | Varieties list checked against proposal, presentation and UX pack; fixed 4 gaps: Yield shows field / claim in the table, compare panel lists pros and cons, Register variety button (Contributor, Master Admin) to screen 12, load error with Try again and stale-source notice (Sathi). |
| 2026-12-10 | Variety profile (screen 10) brought onto the theme: shared page-head (no breadcrumb, rings or illustration), underline tabs, #F4F6F2 fact tiles with quiet source labels (new `ip-source-badge [quiet]`), green claim band and bars in the yield chart, grey PoP stage tiles, compare-style zone bars, tidier version timeline, Enough/Short badge on the seed card, themed empty and missing states. |
| 2026-12-11 | Variety profile aligned with proposal and UX pack: Odisha districts and agro-climatic zones in the sample data; Evidence tab (UX Step 3) with verified/unverified sources; data classification chip in the header; lifecycle row Breeding → Adoption (proposal §4.3); Copy link (F9); Add to compare pre-ticks the variety on the list (`?compare=`); status chip opens Versions; yield warning at 20% to match the list and F7. |
| 2026-12-11 | Variety profile polish: lifecycle as a 5-stage progress tracker, version rail, dark seed card, PoP stage cards, yield chart reuses Home's column chart and tooltip, compact stat-card KPIs. Header gets a full-screen button left of the bell. |
| 2026-12-11 | Review detail (screen 22) built at `/review/items/RV-2026-0418` (JKM 189, new variety from OSSC): split view of AI draft and source page, citation chip and AI confidence on every field, unsourced fields flagged, inline edits kept as a diff, Evidence tab (claim vs trials), History, "On approval this will update", sticky decision bar. Reject and Request changes need a quick-pick reason or a note (Journey 3). Two reviewers from different institutions must approve a new variety. |
| 2026-12-11 | Side menu lists entry screens only (`from` and `atHome` in `sitemap.ts`). 9 screens left the menu: 6, 10, 11, 14, 18, 22, 23, 30 open from their parent page, and 35 is Home. The parent stays highlighted on a child page (Varieties list on any variety profile). "PoP library and detail" renamed "PoP library". Create screens (7, 12, 17, 29) stay in the menu as main tasks. |
| 2026-12-11 | Review queue (screen 21) built at `/review/queue`; it is now the Scientific Reviewer's home. Priority order from Journey 3: overdue, due within 2 days, low AI confidence (<70%), then due date. Filters: type (with counts), due, AI confidence, crop, search. SLA per type from the ICRISAT validation note B3 (variety 10 working days, PoP 7, dataset 5, edited advisory 2). Items from the reviewer's own institution are hidden, with a notice saying how many. J / K and Enter for keyboard use. Every queue item opens its own Review detail. |
| 2026-12-11 | Review detail linked to all 11 queue items, each with its own mock (`public/mocks/review/RV-*.json`, generated from the queue so names, dates and confidence match). Detail now adapts by type: Evidence tab only for variety items; "No AI step" and "Submitted text" for an officer's edited advisory; SeedID links to the variety profile; approval text, second reviewer and who a send-back goes to come from the data. |
| 2026-12-11 | Review queue table rebuilt on the Varieties list pattern (48 px rows, name + grey second line, plain values, To check tags, Priority chip). Action column added as a global table standard (`.ip-table__act`): "Review" on the queue, "View" on the Varieties list. List columns rebalanced to fit at 1600 px. |
| 2026-12-11 | Global back arrow `.ip-back` on every detail page (Variety profile → Varieties list, Review detail → Review queue); breadcrumb dropped. Review detail Draft and sources tab rebuilt: field rows with a green bar on the active one, numbered source chips, edit button beside them; source pane shows the cited page first, then All sources. RV-2026-0409 source count fixed to 3. |
| 2026-12-11 | Global detail page header `.ip-dhead` (arrow, title, chips, sub line, info tiles, actions, tabs) replaces the separate profile and review headers. Review detail tiles: Due, AI confidence, Reviewers, Item ID. |
| 2026-12-11 | Tabs moved out of the detail header into their own global tab bar `.ip-tabs` (separate white card) on Variety profile and Review detail. |
| 2026-12-11 | Tab bar `.ip-tabs` is sticky under the top header; shell publishes `--ip-head-h` (header height) for sticky page parts. Review detail source pane now sticks under the tab bar. |
| 2026-12-11 | Review detail aligned with proposal: (1) Recommendation tags card (Module 4 "Recommendation tagging"): zone, season, recommended-for chips, AI suggestion marked, reset, saved with the decision and shown in History. (2) Evidence adds farmer-field CCE yields beside trials (proposal item J). (3) Approval notice/toast says who is notified, APIs refreshed, VISTAAR updated, or who gives the second approval. (4) "Open at page N" links to Document detail (6) placeholder with doc and page. Mocks: `recTags` on all 11 items, `cce`/`cceN`/`cceSource` on 0402, 0418, 0428 (edited directly; scratch mk_review.py does not know these fields). |
| 2026-12-11 | Review UX pass. Queue: follows the top-bar crop (note names the other crop's waiting/overdue items, "Show both crops"), Priority column merged into Due (chip only when urgent), wider Item column, AI drafts show the requester (Dr. P. Behera, "OUAT Bhubaneswar · AI draft"), two-reviewer items show "1/2 approved" / "2 reviewers", decided items leave the list and count as "done today". Detail: Approve opens a check (fields with no source or low confidence, tags with Edit, Will update) before "Confirm approval" / "Approve anyway"; "Next item" after any decision (same priority order, shared `core/review/queue-order.ts`, session store `ReviewProgress`); overdue/due-today chip in header; source pane capped to the screen with its own scroll; "See Evidence" in field warnings opens the Evidence tab; decision bar z-index 35 above the sticky tab bar. |
| 2026-12-11 | Toast system (ToastService + ip-toast-host, 5 kinds incl. "soon"); planned screens show a Coming soon toast instead of opening the placeholder page; Review detail and Copy link use it; Mobile view removed from the side menu (Extension Officer still lands on /field/today). |
| 2026-12-14 | Public landing page (61) built at `/` with its own PublicShell, following the user's two reference pages (Agriswara, NaturaX) in IntelPulse tokens. Native scroll, CSS scroll-driven effects with @supports fallback, accessible hero slider. Public seed availability shows a band (Available / Limited / Not listed), never quantities. Artwork, partners and figures are placeholders. Draft and sources now shows New / Updates / No change against the profile and a real source page. |
| 2026-12-14 | Public home page aligned with Proposal-v2: national DPI framing (KBK and Odisha removed; pilot area is for ICRISAT to name), DA&FW owner line, knowledge contributors, five pillars, downstream benefits accordion, 6 capabilities, proposal-only figures, a DPI ecosystem section (SeedID hub, lifecycle, trust row) and variety zones. |
