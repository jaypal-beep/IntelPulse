# PRD — IntelPulse (Frontend UI/UX Phase)

> **Product:** IntelPulse — Digital Pulses Registry & Unified Pulses Knowledge Management System
> **Client:** ICRISAT (hosted on DA&FW, Govt. of India cloud) · **Implementation partner:** AMNEX
> **Document scope:** Frontend UI/UX design and clickable Angular + Bootstrap prototype only. Backend, ML, ETL and live integrations are out of scope for this phase and are represented by mock data.
> **Sources:** `IntelPulse ICRISAT Proposal-v2.pdf`, `Technical Presentation-v2.pdf`, and the published Personas & IA page.
> **Status:** Draft v0.1 · 2026-12-09

---

## 1. Product overview

IntelPulse is a national digital public infrastructure (DPI) for pulses. It brings scattered research, field, satellite and programme data into one validated knowledge base and turns it into decision-ready outputs:

- a **National Pulses Seed Registry**, where every variety gets a unique **SeedID**
- a **dynamic knowledge bank** of Package of Practices (PoP), organised by variety and agro-climatic zone
- **geo-contextual suitability** and **variety-specific advisories**
- **planning dashboards** for government (seed demand, area expansion, production, risk)
- a **feedback loop** that compares breeder-claimed performance with field and CCE data

Phase-1 crops: **Pigeon pea (Arhar/Tur)** and **Black gram (Urad)**, in selected clusters.

The platform links to Bharat-VISTAAR, KrishiDSS (incl. ACASA), AgriStack (Farmer, Farm and Crop registries, DCS), Sathi, DGCES and KrishiMapper.

### What this phase delivers

| Deliverable | Description |
|---|---|
| UX documentation | UX pack in `UX/` (personas, journeys, sitemap, flows, plan, workshop) is the master; `UX-InformationArchitecture.md` summarises it for the frontend |
| Design system | Tokens, Bootstrap theme, component library (`Design.md`) |
| Wireframes → hi-fi screens | All MVP screens, desktop + mobile (field app) |
| Clickable prototype | Angular app with Bootstrap, mock JSON data, role switcher, no real backend |
| Frontend handover kit | Folder structure, coding rules, component inventory, API contract stubs (TypeScript interfaces) |

This maps to proposal milestone **M-2 (UI/UX wireframes)** and prepares the frontend for **M-3 (Alpha)**.

---

## 2. Problem statement

India is the largest producer and consumer of pulses, yet it does not meet domestic demand. The reasons the proposal gives:

1. **Fragmented knowledge.** Variety data, PoPs, trial results and programme MIS sit in different institutions, formats (PDF, Excel, shapefiles) and portals.
2. **Generic advisories.** State-level PoPs do not account for variety, block-level agro-ecology or the current season.
3. **Seed system gaps.** Seed indents are planned from last year's numbers. Breeder claims are not checked against field reality, and newly notified varieties are not reached by extension staff.
4. **No feedback loop.** Field performance does not flow back to improve recommendations, so poor varieties are never dropped.
5. **Low trust in AI output** unless there is visible expert validation and source lineage.

**UX problem in one line:** five very different roles (scientific reviewers, data contributors, state planners, extension officers, platform admins) plus a read-only leadership view need one consistent product that shows each of them only what they need, in their geography and season, with clear provenance for every recommendation.

---

## 3. Target users

**Master personas: UX pack Step 1** (`UX/`), summarised in `UX-InformationArchitecture.md` §2.

| Role | Persona | Type | Primary device | Core need |
|---|---|---|---|---|
| Scientific Reviewer | Dr. Meera Rao (ICRISAT / ICAR-IIPR / SAU) | Direct, approves | Desktop | Approve varieties, PoPs and AI output against visible evidence |
| Data Contributor | Rajesh Patil (seed corporation, SAU, AICRP centre) | Direct, contributes | Desktop | Register varieties and upload trial data without repeated rejections |
| State Planner | Anita Verma (Joint Director, state department) | Direct, consumes | Laptop, projector | Decide where to push pulses and how much seed is needed |
| Extension Officer | Suresh Kumar (KVK SMS, block officer) | Direct, consumes | Phone (3G/4G), shared desktop | Right variety and in-season advice for the block, in the local language; field feedback |
| Platform Admin | Vikram Shah (ICRISAT / DA&FW nodal IT) | Direct, operates | Desktop | Users, roles, ingestion and integration health |
| Leadership Viewer | DA&FW / ICRISAT management | Read-only | Laptop | National view, analytics, annual review |
| Farmers, FPOs, dealers, partner systems | — | Indirect | — | Reached via VISTAAR, KDSS, SMS, public pages and APIs |

---

## 4. Goals

### 4.1 Product goals (from proposal)
- G1. Create a single authoritative registry for pigeon pea and black gram varieties (SeedID, full profile, geography).
- G2. Deliver variety-specific, geo-contextual PoPs and advisories.
- G3. Support area intensification: rice fallows, rainfed areas, intercropping, seasonal fallows.
- G4. Enable evidence-based planning: seed demand, area expansion, production, risk.
- G5. Close the loop: breeder claim vs field performance (trials, FLDs; CCE as district context), drop / retain / promote varieties.
- G6. Interoperate with the DPI ecosystem (VISTAAR, AgriStack, KDSS, Sathi).

### 4.2 UX goals (this phase)

| Goal | Measure (validated in usability testing of the prototype) |
|---|---|
| U1. Role-appropriate, uncluttered navigation | Each role sees ≤ 7 sidebar items; first-click success ≥ 80% on top tasks |
| U2. Trustworthy knowledge | Every recommendation shows source, status and version; reviewers can see a diff in ≤ 2 clicks |
| U3. Fast expert review | Approve or return an AI-drafted PoP in < 3 minutes (task test) |
| U4. Field-ready mobile experience | Extension worker submits feedback in < 60 s on a 360 px screen, works offline |
| U5. Context-aware by default | Crop, season and geography context persists across all screens |
| U6. Accessible | WCAG 2.1 AA: contrast, keyboard, screen-reader labels |
| U7. Multilingual-ready | All UI strings externalised; English + Hindi in prototype; layout tolerates +40% text length |
| U8. Build-ready | 100% of screens built from documented Bootstrap-based components; no one-off styles |

### 4.3 Non-goals (this phase)
- Backend services, database, ML models, ETL pipelines
- Real integrations with VISTAAR, AgriStack, Sathi, KDSS (simulated with mock data and status screens)
- Authentication with Keycloak (simulated with a role switcher; real login screen designed)
- A native farmer app (farmers are reached via VISTAAR / SMS; see open decision D2)
- Native mobile apps (the field app is a responsive PWA-ready Angular view)

---

## 5. Core features — MVP

> **Section structure and screen priorities now follow UX pack Step 3** (Home + Knowledge, Registry, Data, Review, Advisory, Insights, Admin; 67 screens, P1/P2/P3 by milestone). The feature groups below are kept as the functional scope; where they disagree with the pack, the pack wins. Mapping: Data hub → Data (+ job monitor in Admin) · Advisories & PoP → Advisory (PoP library in Registry) · Suitability, Planning & risk → Insights · Performance & feedback → Review (claim vs field, decisions), Advisory (feedback), Insights (adoption) · Integrations → Admin.

Priority: **P0** = must be in the prototype, **P1** = designed and prototyped if time allows, **P2** = designed as wireframe only.

### 5.1 Platform shell (all roles) — P0
- Login screen (Keycloak-style; simulated), role switcher for demo
- Top bar: global search, **context selector** (Crop · Season · State › District › Block), language switch (EN / हिं), notifications, profile
- Role-filtered left sidebar, breadcrumbs, responsive collapse to off-canvas on mobile
- Role-based Home: each role lands on its own work (Reviewer → review queue, Contributor → my submissions, Planner → planning dashboard, Extension → variety finder / mobile Today, Admin → system health)
- Empty, loading, error and no-access states

### 5.2 Registry (Module 1 — Seed System Intelligence) — P0
- Variety list: search, filters (crop, zone, season, duration, resistance, status), table/card toggle, export
- **Variety profile**: tabs for Overview, Traits, Suitability, PoP, Performance (claimed vs validated), Lifecycle, Seed availability, Versions
- Compare up to 4 varieties side by side
- Submit a variety (multi-step wizard with document upload) — breeder
- Agro-climatic zone, Pest & Disease and PoP libraries (list + detail)
- Source badges: *Breeder claim* · *Field validated* · *Model estimate*

### 5.3 Data hub (Module 2 — Ingestion & ETL) — P0
- Data source list and status
- Batch upload wizard: file → column mapping → validation report → confirm
- Ingestion job list with schedules and run history
- Validation issues queue; duplicate finder and merge screen
- Data lineage panel (reusable on any record)

### 5.4 Review & governance — P0
- Review queue (filter by type, due date, priority)
- Item review screen: side-by-side diff, evidence and citations panel, comments, approve / return / reject
- Version history and lineage timeline
- Workflow status chips: Draft → Validating → In review → Approved → Published → Superseded / Retired, plus Changes requested and Rejected

### 5.5 Advisories & PoP (Module 5) — P0
- Advisory composer: AI draft (mocked) + rich edit + channel preview (SMS 160 chars, VISTAAR card, PDF)
- Dynamic PoP generator: choose variety + zone + season → stage-wise PoP
- Crop-season calendar view
- Published advisories list and dissemination log

### 5.6 Suitability & expansion (Module 3, Pillars 2–3) — P1
- Map explorer (OpenLayers) with layers: suitability by variety, agro-climatic zones, rice fallow, rainfed, district boundaries
- Pre-season cluster identification (select and save clusters)
- Priority area views (rice fallow, rainfed, intercropping, fallow/wasteland, diversification, tribal & hill)
- Scenario modelling (simple inputs → mocked result)

### 5.7 Planning & risk (Modules 4 and 6) — P1
- Strategic planning dashboard (KPIs, charts, map)
- Seed demand & deployment planner (variety × district table + chart)
- Area expansion simulator, production forecast, yield gap analysis
- Risk & vulnerability: crop-loss heat map, climate exposure, Farmer Risk Index (P2 until data access is confirmed)
- Reports & briefs export (PDF / Excel — mocked)

### 5.8 Performance & feedback (Module 8, Pillar 5) — P1
- Field feedback list and detail (photos, location, yield)
- Breeder claim vs field performance (AICRP trials and FLDs per variety; CCE shown only as crop-level district context)
- Adoption analytics
- Drop / suggest recommendations board
- Model performance & drift (P2)

### 5.9 Field app — mobile web (extension worker) — P0
- Today: advisories for my block
- Variety finder (location-first)
- Variety card and stage-wise PoP
- Submit field feedback (photo, yield, issue) with offline-queue UI state
- Local-language toggle

### 5.10 Integrations & Administration — P2
- Connected systems status (VISTAAR, AgriStack, KDSS, Sathi, DGCES, KrishiMapper)
- API clients & keys, exchange logs
- Users & roles, organisations, master lists, audit log

---

## 6. Assumptions and constraints
- Frontend tech is taken from the proposal's technology stack: **Angular** frontend. This PRD adds **Bootstrap (latest)** as the UI framework (see `Architecture.md`).
- No FRD has been signed yet; this PRD feeds the FRD (milestone M-1). Anything here not in the signed FRD is a change request later.
- All data in the prototype is realistic **sample data**, labelled as such.
- The proposal's "complete seed registry attributes" list is missing; a proposed attribute set is used (see `UX-InformationArchitecture.md`).
- Build timeline is inconsistent between documents (3 vs 6 months); this phase plan follows the UI/UX milestone only.

## 7. Open decisions
The 40 workshop questions (A1–E5) in the UX pack's Workshop Pack replace the earlier D1–D8. Frontend decisions already taken: `UX-InformationArchitecture.md` §9.
