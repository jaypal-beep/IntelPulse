# UX & Information Architecture — IntelPulse

> **Master IA: the UX pack in `UX/`** (Steps 1–5 and the ICRISAT Validation Workshop Pack). This file summarises it for the frontend team, records the decisions taken while aligning to it, and holds the frontend rules the pack doesn't cover (context bar, URLs, filters, labels).
> Review of the pack, with contradictions still to fix: `UX/UX-Review.md`.
> Status: **v0.2 · 2026-12-10**, realigned to the UX pack. (v0.1 used 10 work areas and 6 personas; it is replaced.)

| Topic | Source of truth |
|---|---|
| Personas, role × module matrix, RBAC notes | `UX/… Step 1 Personas & Role × Module Matrix.docx` |
| Journeys J1–J7 | `UX/… Step 2 User Journeys.docx` |
| Sitemap, 67-screen inventory, proposal traceability | `UX/… Step 3 Information Architecture & Sitemap.docx` |
| Flows F0–F14, 8 system states | `UX/… Step 4 User Flows.docx` |
| Screen order, templates, milestones | `UX/… Step 5 Design Execution Plan.docx` |
| Questions, recommended answers, draft field list | `UX/… ICRISAT Validation Workshop Pack.docx` |

---

## 1. Summary

- **Five primary roles**, all in one web console: Scientific Reviewer, Data Contributor, State Planner, Extension Officer, Platform Admin. **Leadership Viewer** is read-only. Farmers are reached only through VISTAAR, KrishiDSS, SMS and Sathi; partner systems use APIs.
- **Two zones:** public (landing, sign-in, request access, recovery, GIGW pages; catalogue and API docs if ICRISAT approves) and secure.
- **The secure zone is Home plus 7 task-based sections:** Knowledge, Registry, Data, Review, Advisory, Insights, Admin. The 9 proposal modules sit behind them, so users never see module numbers.
- **The variety record (SeedID) is the hub.** Every section deep-links to `/registry/varieties/{seedId}`.
- **67 screens:** 19 P1 (Alpha, M-3), 31 P2 and 17 P3 (Beta, M-4). Workshop recommendations would move screens 26 and 34 to release 2, leaving 65 in release 1.
- **Geography and crop are a global context,** not pages.

---

## 2. Roles and homes

| Role (Keycloak) | Persona in the pack | Lands on | Menu (Home + sections) | Mobile priority |
|---|---|---|---|---|
| Scientific Reviewer | Dr. Meera Rao | Review queue (21), `/review/queue` | Home, Knowledge, Registry, Review, Insights | Low |
| Data Contributor | Rajesh Patil | My submissions (19) | Home, Knowledge, Registry, Data | Low |
| State Planner | Anita Verma | Planning dashboard (35) | Home, Knowledge, Registry, Insights, Advisory (read) | Medium |
| Extension Officer | Suresh Kumar | Variety finder (28); on a phone, the **Today** home (see §6) | Home, Knowledge, Registry, Advisory, Insights (weather, soil) | **High** |
| Platform Admin | Vikram Shah | System health (Home 2, admin variant) | All sections | Low |
| Leadership Viewer | DA&FW / ICRISAT leadership | Planning dashboard (35), national view | Home, Insights, Review (annual review only) | Medium |
| **Master Admin** *(added, not in the pack)* | Super admin | Planning dashboard (35) | **Every section and every screen**, plus the Extension mobile view | Low |

**Master Admin** (added 2026-12-10 at the user's request): a super-admin role that sees all sections and all 55 section screens. It is the prototype's default role, for full walkthroughs. The pack's closest role is Platform Admin. *To confirm with ICRISAT:* whether a real super-admin role is wanted, and who would hold it (it would bypass separation of duties, so every action must be audited).

**Rules carried into the build**
- Role comes from Keycloak; users never pick it at sign-in. A user with two roles switches from the **profile menu** (Workshop A7). Every action is audited under the active role.
- Opening a section outside the role shows the **No permission** state (why, who to ask, link home), never a blank page.
- Separation of duties: nobody approves their own submission. The same-institution rule is still open (`UX/UX-Review.md` #9).
- Only Reviewers approve knowledge. Extension Officers publish **unchanged** advice from approved PoPs directly. Edited advice goes to a reviewer.

Secondary users (FPOs, seed dealers, agri-businesses, certification officers, public visitors): Step 1. None get accounts in phase 1 (Workshop A5 recommendation).

---

## 3. Navigation model

### 3.1 App shell
```
┌────────────────────────────────────────────────────────────────────────────┐
│ TOP BAR (Dark BG) IntelPulse · [Search varieties, SeedID, notification no.] │
│                   EN/हिं · Notifications · Profile ▾ (role switch, settings, │
│                   help, sign out)                                           │
├───────────────┬────────────────────────────────────────────────────────────┤
│ SIDEBAR       │ CONTEXT BAR  Crop · Season · State › District › Block       │
│ Home          │ Breadcrumb  Section › List › Detail                          │
│ Knowledge     │ PAGE HEADER  Title · status · actions                        │
│ Registry      │ CONTENT                                                      │
│ Data …        │                                                              │
│ (role-filtered)│ FOOTER (GIGW links: accessibility, help, terms, contact)    │
└───────────────┴────────────────────────────────────────────────────────────┘
```
- The sidebar collapses to icons on tablet. On mobile it becomes a **bottom bar with 4 items + More** (Step 3).
- At most 3 levels (section → list → detail); every page within 3 clicks of Home.
- Exactly one sidebar item is active. Home is active only on `/home`; for roles whose home is a section (Reviewer → Review), that section is active.

### 3.2 Global context (Crop · Season · Geography)
- **Crop:** Pigeon pea · Black gram · All. Default from the profile.
- **Season:** Kharif / Rabi / Summer + year. Default = current or upcoming.
- **Geography:** National › State › District › Block, pre-set from the user's jurisdiction ("juris." in the Step 1 matrix). Users can't go above their jurisdiction.
- Kept in a root signal store and mirrored in the URL (`?crop=pp&season=k2026&geo=MP.SGR`) so shared links keep context. *(Prototype: store only; URL sync is a build task.)*

### 3.3 Search, notifications, URLs
- **Global search:** varieties by name, synonym, SeedID or notification number; results grouped by type; `/` focuses it. Lands on Knowledge library results (5) for text queries (F6).
- **Notifications:** review assigned · changes requested · item published · ingestion failed · integration down · advisory due · new variety in my zone. Each links to the exact item.
- **URLs:** `/<section>/<collection>/<id>/<tab>`, for example `/registry/varieties/IP-PP-0142/performance` and `/review/{itemId}`. Breadcrumb mirrors the URL. Every tab, filter set and map view is linkable.
- After session expiry: sign in again, return to the same page with unsaved form data kept.

---

## 4. Sections at a glance

Full inventory with modules, personas, priority and milestone: Step 3. The prototype's sitemap data mirrors it in `intelpulse-web/src/app/core/nav/sitemap.ts`.

| Section | Route | Screens | P1 screens |
|---|---|---|---|
| Shell | `/home`, profile menu | 1–4, 67 | 1 Login, 2 Role-based home, 67 First-login setup |
| Knowledge | `/knowledge` | 5–8 | 5, 6, 7 |
| Registry | `/registry` | 9–16 | 9, 10, 12, 13 |
| Data | `/data` | 17–20 | 17, 18, 19 |
| Review | `/review` | 21–27 | 21, 22 |
| Advisory | `/advisory` | 28–34 | — |
| Insights | `/insights` | 35–53 | — |
| Admin | `/admin` | 54–60 | 54 |
| Public | `/` (before sign-in) | 61–66 | 61, 63, 64 |

---

## 5. Status list (one for every knowledge item)

Agreed while aligning (fixes `UX/UX-Review.md` #8). It replaces both v0.1's list and the pack's Step 2 list.

```
Draft → Validating → In review → Approved → Published → Superseded / Retired
                         │
                         ├─ Changes requested (back to the contributor, with a reason)
                         └─ Rejected (terminal, reason required)
```

| Status | Meaning | Chip tone |
|---|---|---|
| Draft | Being written; autosaved | neutral |
| Validating | Automatic checks running (schema, ranges, duplicates, SeedID, geography) | caution |
| In review | With a Scientific Reviewer | review |
| Changes requested | Sent back with a reason; contributor edits and resubmits | warning |
| Approved | Signed off, not yet synced to APIs and channels | info |
| Published | Live in the registry, APIs, VISTAAR | success |
| Superseded | Replaced by a newer version (kept for history and diff) | neutral |
| Retired | Withdrawn, e.g. a "drop" decision (F7) | neutral |
| Rejected | Ended with a reason | danger |

- Only **Published** items reach APIs, VISTAAR and the public catalogue. A provisional SeedID is issued on submission but kept out of APIs until published (Workshop B1).
- Editing a published item creates a new draft version; the published one stays live until the new one is published.

---

## 6. Prototype status (`intelpulse-web`)

| Pack screen | Prototype route | Notes |
|---|---|---|
| 35 Planning dashboard (Planner and Leadership home) | `/home` | Season band, KPIs, block risk map, planner tasks, claim vs field. Leadership sees a read-only label. |
| 9 Varieties list | `/registry/varieties` | Filters, sort, compare tray. |
| 10 Variety profile | `/registry/varieties/IP-PP-0142` | Overview, Evidence and Versions tabs built; header carries status (opens Versions), data classification, Copy link and Add to compare. Yield chart shows trials + FLDs per variety and CCE only as a district average across all varieties. |
| 2 Home, Extension Officer (mobile variant) | `/field/today` | **Added to the inventory:** today's approved advisory, offline banner, finder and feedback shortcuts. The bottom bar links to the finder (28) and feedback (32). |
| Section landing pages | `/knowledge`, `/data`, `/review`, `/advisory`, `/insights`, `/admin`, `/registry` | List each section's screens with number, priority and built status. They also show the No permission state. |
| Role switcher (3, profile menu) | Top bar → avatar | Switches between all 7 roles (6 from the pack + Master Admin) and lands on each role's home. |
| Side menu, three levels | Sidebar | **L1** section → **L2** group → **L3** screen. One section open at a time; groups open and close on their own and show a screen count. The group holding the current page opens by itself. Built screens have a green dot; planned ones are dimmed and open a planned-screen page (`/{section}/screen/{no}`). Section landing pages show their cards under the same group headings. **Only entry screens are in the menu.** Detail pages, flow steps and views behind a button open from their parent and are left out: Document detail (6) from Library (5); Variety profile (10), Compare (14) from Varieties list (9); Lifecycle timeline (11) from the profile; Validation report (18) from Bulk upload (17); Review detail (22) and Version history (23) from Review queue (21); Preview and publish (30) from the builder (29). Planning dashboard (35) is Home, so it is not repeated under Insights. While a child page is open, its parent stays highlighted. The section page still lists every screen, marked "Opens from …". |

---

## 7. Content model

### 7.1 Variety record
Start from the **draft registry field list in the Workshop Pack** (for question D1), owned by the ICRISAT data manager and a pulses scientist. Additions from the frontend side:
- Every value carries a **source** (breeder claim · field validated · model estimate · external system/gazette), a **date** and a **reference**.
- **Field performance is variety-level only from AICRP trials, FLDs and KVK feedback.** CCE yields are crop-level and appear only as **district context**, never as a variety's yield (Workshop B6).
- **Units:** store yield in kg/ha (as the field list has it); display q/ha in field and advisory screens, with the unit always shown.

### 7.2 Package of Practices (PoP)
Keyed by **variety × agro-climatic zone × season × system** (sole, intercrop, relay, rice fallow). Stages: land preparation · seed and sowing · nutrients · water · weeds · pests and diseases by stage · intercropping or relay · harvest and post-harvest. Each stage has timing (days after sowing), actions, inputs with quantities, source badges and version.

### 7.3 Advisory
Title, crop, variety (optional), geography, crop stage, valid from–to, trigger (weather, pest risk, stage), message, SMS version (≤ 160 characters), voice script, languages, channels (VISTAAR, KDSS, SMS, PDF), status, version, author, reviewer (if edited) and source badges.

---

## 8. Taxonomy, filters and labels

### 8.1 Registry filters
Crop · Season · Agro-climatic zone · State / district · Maturity group (pigeon pea: early < 140 d, medium 140–180 d, late > 180 d; black gram 65–90 d, *indicative, confirm with ICRISAT*) · Resistance / tolerance · Climate-resilient · Suitable system · Release year · Releasing institution · Seed availability · Status · Source.

### 8.2 Labelling rules
- Sections are named by task, never by module number.
- Use the domain's words: PoP, SeedID, FLD, CCE, kharif, rabi, q/ha, KVK.
- Sentence case everywhere. Status labels exactly as in §5.
- Screen references in docs use the pack's numbers, e.g. "Variety profile (10)". Our old codes (REG-02, FLD-01) are retired.

---

## 9. Open decisions

The pack's Workshop Pack holds the full list of 40 questions (A1–E5) with Amnex's recommended answers. Decisions already taken on the frontend side:

| Decision | Choice | Basis |
|---|---|---|
| Master IA | UX pack (7 sections, 5 roles + Leadership) | User decision, 2026-12-10 |
| Two-role users | Role switcher in the profile menu | Workshop A7 recommendation |
| Status list | §5 | `UX/UX-Review.md` #8 |
| CCE | District context only, never per variety | Workshop B6 |
| Extension mobile home | Keep the "Today" screen as Home (2), mobile variant | Prototype |

Still to fix in the pack itself: `UX/UX-Review.md` §2 (items 1–7, 9, 10) and §3.

---

## 10. Glossary

| Term | Meaning |
|---|---|
| **ACASA** | Atlas of Climate Adaptation in South Asian Agriculture (via KrishiDSS) |
| **AgriStack** | GoI agricultural DPI: Farmer Registry, Farm Registry, Crop Sown Registry |
| **AICRP** | All India Coordinated Research Project (multi-location variety trials) |
| **Bharat-VISTAAR** | National AI-enabled agricultural advisory platform |
| **CCE** | Crop Cutting Experiment: official crop-level yield measurement by district |
| **DGCES** | Directorate General of Crop Estimation and Statistics |
| **FLD** | Front-Line Demonstration: on-farm demonstration of a variety and its practices |
| **GIGW** | Guidelines for Indian Government Websites |
| **KrishiDSS (KDSS)** | Krishi Decision Support System, national geospatial agri platform |
| **KVK** | Krishi Vigyan Kendra, district farm science centre |
| **PoP** | Package of Practices |
| **Rice fallow** | Land left uncultivated after kharif rice (~11–12 Mha), suited to short-duration pulses |
| **Sathi** | Seed traceability and inventory system |
| **SeedID** | Unique digital identity of a variety in IntelPulse |
| **SAU** | State Agricultural University |
| **UX4G** | Government of India design system (built on Bootstrap) |

## 10. Side-menu groups (L2) — IntelPulse proposal, 2026-12-10

The UX pack lists screens per section but has no groups. These L2 groups were added so long sections (Insights has 19 screens) stay scannable. Pack rule kept: at most three levels (section → list → detail). **To confirm in the ICRISAT workshop.**

| L1 section | L2 groups (screen numbers) |
|---|---|
| Knowledge | Library (5, 6) · Contribute (7, 8) |
| Registry | Varieties (9, 10, 11, 14, 12) · PoP and reference (13, 15, 16) |
| Data | Upload and validate (20, 17, 18) · Submissions (19) |
| Review | Review work (21, 22, 23) · Performance (24, 25) · Governance (26, 27) |
| Advisory | Recommendations (28, 33, 34) · Create and publish (29, 30, 31) · Field feedback (32) |
| Insights | Planning (35, 40, 53) · Suitability and climate (36–39) · Crop performance (41–44) · Seed and market (45–47) · Risk and impact (48–52) |
| Admin | People and access (54, 60) · System health (55, 56, 59) · Configuration (57, 58) |
