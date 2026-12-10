# Architecture — IntelPulse Frontend (UI/UX Phase)

> Scope: frontend architecture for the Angular + Bootstrap UI and clickable prototype. Backend boxes are shown only so the frontend's contracts with them are clear; nothing on the backend is built in this phase.
> Versions checked against the npm registry on 2026-12-09. Re-check at project setup with `npm view <package> version`.

---

## 1. High-level architecture

### 1.1 Target system (from proposal) and where the frontend sits

```
                ┌────────────────────────── Users ───────────────────────────┐
                │ Scientific Reviewer · Data Contributor · State Planner ·    │
                │ Extension Officer (mobile) · Platform Admin · Leadership    │
                └───────────────┬─────────────────────────────────────────────┘
                                │ HTTPS
┌───────────────────────────────▼──────────────────────────────────────────────┐
│  FRONTEND  (this phase)    Angular 21 SPA  +  Bootstrap 5.3 (custom theme)   │
│                                                                              │
│  ┌──────────── App shell ─────────────┐  ┌──────── Feature areas ─────────┐  │
│  │ Top bar · Context bar (crop,       │  │ Home · Knowledge · Registry ·   │  │
│  │ season, geography) · Role sidebar  │  │ Data · Review · Advisory ·      │  │
│  │ · Breadcrumb · Notifications       │  │ Insights · Admin ·              │  │
│  └────────────────────────────────────┘  │ Extension mobile home           │  │
│                                          └─────────────────────────────────┘  │
│  ┌──────── Shared UI library ─────────┐  ┌──────── Core services ─────────┐  │
│  │ Design tokens · Bootstrap theme ·  │  │ Auth/role (mock → Keycloak) ·   │  │
│  │ ip-* components · Map · Charts     │  │ Context store · i18n · HTTP +   │  │
│  └────────────────────────────────────┘  │ interceptors · Mock API layer   │  │
│                                          └──────────────┬──────────────────┘  │
└─────────────────────────────────────────────────────────┼────────────────────┘
                                                          │ REST / GraphQL (JSON),
                    ┌─────────────────────────────────────┤ WMS/WFS (GeoServer)
                    │  PROTOTYPE: mock layer answers here │
                    ▼                                     ▼
┌──────────────────────────────── BACKEND (later phases) ──────────────────────┐
│ Spring Boot microservices · Keycloak (OIDC, RBAC) · PostgreSQL + PostGIS ·   │
│ Kafka · GeoServer · ML services · Open API gateway                           │
└──────────────────────────────────────┬───────────────────────────────────────┘
                                       │ APIs
        Bharat-VISTAAR · KrishiDSS (ACASA) · AgriStack (Farmer/Farm/Crop, DCS) ·
        Sathi · DGCES · KrishiMapper · State crop maps
```

### 1.2 Frontend layers

| Layer | Responsibility | Lives in |
|---|---|---|
| **App shell** | Layout, navigation, context bar, role-based menu, global search, notifications, error boundaries | `src/app/layout` |
| **Feature areas** | One lazy-loaded route per pack section (Knowledge, Registry, Data, Review, Advisory, Insights, Admin); screens, feature components, feature state | `src/app/features/*` |
| **Shared UI** | Reusable presentational components (`ip-*`), directives, pipes. No business logic, no HTTP | `src/app/shared` |
| **Core** | Singletons: auth/role, context store, i18n, HTTP interceptors, API clients, guards | `src/app/core` |
| **Data access** | Typed API services and models (TypeScript interfaces = future API contract) | `src/app/core/api`, `src/app/core/models` |
| **Mock layer** | Serves JSON fixtures with simulated latency and errors; switchable by environment | `src/mocks` |
| **Theme** | Design tokens, Bootstrap Sass overrides, utilities | `src/styles` |

### 1.3 Key architecture decisions

| # | Decision | Why |
|---|---|---|
| A1 | **Angular standalone components + signals**, no NgModules | Current Angular default; simpler lazy loading; signals for local and context state |
| A2 | **Bootstrap 5.3 via Sass source**, not the CDN CSS | Needed to apply the IntelPulse palette through Sass variables and CSS custom properties |
| A3 | **ng-bootstrap** for interactive widgets instead of Bootstrap's JS bundle | Angular-native modals, dropdowns, datepicker, typeahead, offcanvas; no direct DOM manipulation |
| A4 | **Context store** (crop, season, geography) as a root signal service, mirrored in the URL query | Every screen filters by it; deep links keep context; matches IA |
| A5 | **Mock-first data layer**: real `HttpClient` services hitting a mock interceptor | Screens are wired exactly as they will be in production; swap to real APIs by changing environment only |
| A6 | **Role-based access in the UI** via route guards and an `*ipCan` structural directive, fed by a mock role switcher | Prototype demos every persona; later reads Keycloak token roles |
| A7 | **OpenLayers** for maps | Best fit for OGC WMS/WFS from GeoServer (proposal stack), PostGIS GeoJSON |
| A8 | **Apache ECharts** (via ngx-echarts) for charts | Heatmaps, maps, large datasets, good theming; one chart library across the product |
| A9 | **ngx-translate** for runtime language switching | Users switch EN ⇄ हिं without reload; regional languages added as JSON files |
| A10 | **PWA-ready field app** as responsive routes under `/field` | Extension workers on low bandwidth; offline-queue UI designed now, service worker enabled in build phase |

---

## 2. Technology stack

### 2.1 Mandated by the proposal (frontend-relevant)
- **Frontend framework:** Angular
- **Auth & RBAC:** Keycloak (frontend integrates via OIDC later)
- **Spatial services:** GeoServer (WMS/WFS), PostGIS (GeoJSON)
- **Standards:** REST, GraphQL, GeoJSON, OGC
- **Containers:** Docker / Kubernetes (frontend is shipped as a static Nginx container)

### 2.2 Frontend stack for this project

| Concern | Choice | Version (npm, 2026-12-09) | Notes |
|---|---|---|---|
| Framework | Angular | 21.2.x (LTS) | Standalone, signals, new control flow (`@if`, `@for`), zoneless. Chosen over 22 because Angular CLI 22 needs Node 24.15+; move to 22 later with `ng update`. |
| Language | TypeScript | 5.9.x (Angular 21 build tools require < 6.0) | `strict: true` |
| UI framework | **Bootstrap** | **5.3.9** (latest) | Sass source, custom theme, CSS variables, dark mode via `data-bs-theme` |
| Angular widgets | ng-bootstrap | 20.0.x | Peer: Angular ^21, `@popperjs/core` ^2.11.8, `@angular/localize` |
| Icons | Lucide (`lucide`) | 1.89.x | Inline SVG via the shared `ip-icon` component; only registered icons are bundled; one icon set only |
| Maps | OpenLayers (`ol`) | 10.11.x | WMS/WFS, GeoJSON, vector tiles |
| Charts | Apache ECharts + ngx-echarts | 6.1.x / 21.0.x | Theme built from design tokens |
| i18n | @ngx-translate/core | 18.1.x | JSON per language |
| Forms | Angular Reactive Forms | built in | Typed forms |
| State | Angular signals + small services | built in | No NgRx unless complexity grows |
| HTTP / mocks | HttpClient + mock interceptor | built in | JSON fixtures in `src/mocks` |
| Tables | Bootstrap tables + own `ip-data-table` | — | Sorting, paging, column chooser, sticky header |
| Fonts | Roboto + Noto Sans Devanagari (self-hosted) | — | See `Design.md` |
| Lint / format | ESLint (angular-eslint) + Prettier + Stylelint | latest | Enforced in CI |
| Unit tests | Angular's default test runner (Vitest in the Angular 21 CLI) | — | Components and services |
| E2E / a11y | Playwright + axe-core | latest | Key journeys + accessibility checks |
| Component docs | Storybook for Angular | latest | Living component library for the `ip-*` set |
| Package manager | npm | — | Lockfile committed |

> Do not add jQuery, Angular Material, PrimeNG or Tailwind: they conflict with Bootstrap as the single UI system.

### 2.3 Environments

| Env | Data | Purpose |
|---|---|---|
| `mock` (default in this phase) | JSON fixtures via interceptor | Design reviews, usability tests, demos |
| `dev` | Real backend dev APIs | From M-3 |
| `staging`, `prod` | Real APIs, Keycloak | M-4 / M-5 |

---

## 3. Folder structure

```
intelpulse-web/
├── angular.json
├── package.json
├── tsconfig.json
├── .eslintrc.json · .prettierrc · .stylelintrc.json
├── docs/                         # PRD.md, Architecture.md, Rules.md, Design.md,
│                                 # UX-InformationArchitecture.md, Task.md, Memory.md
├── .storybook/
├── public/
│   ├── i18n/                     # en.json, hi.json, (mr.json, te.json, or.json …)
│   ├── fonts/                    # Roboto, Noto Sans Devanagari (woff2)
│   └── images/                   # logos, illustrations, empty-state art
└── src/
    ├── main.ts
    ├── index.html
    ├── app/
    │   ├── app.config.ts         # providers: router, http, i18n, mock interceptor
    │   ├── app.routes.ts         # top-level lazy routes
    │   ├── app.component.ts
    │   │
    │   ├── core/                 # singletons, never imported by shared/
    │   │   ├── auth/             # role.service.ts, mock-auth.service.ts, auth.guard.ts, can.directive.ts
    │   │   ├── context/          # context.store.ts (crop, season, geography), context.url-sync.ts
    │   │   ├── i18n/             # translate config, language.service.ts
    │   │   ├── http/             # api-base.interceptor.ts, error.interceptor.ts, loading.interceptor.ts
    │   │   ├── api/              # variety.api.ts, advisory.api.ts, review.api.ts, … (one per domain)
    │   │   ├── models/           # variety.model.ts, pop.model.ts, advisory.model.ts, workflow.model.ts …
    │   │   └── nav/              # nav.config.ts (sidebar items + required roles)
    │   │
    │   ├── layout/               # app shell
    │   │   ├── shell/            # shell.component (top bar + sidebar + outlet)
    │   │   ├── top-bar/
    │   │   ├── context-bar/
    │   │   ├── sidebar/
    │   │   ├── breadcrumb/
    │   │   └── field-shell/      # mobile shell for /field routes (bottom nav)
    │   │
    │   ├── shared/               # presentational, reusable, no HTTP
    │   │   ├── components/       # ip-button, ip-status-chip, ip-source-badge, ip-kpi-card,
    │   │   │                     # ip-data-table, ip-filter-panel, ip-empty-state, ip-page-header,
    │   │   │                     # ip-stepper, ip-file-upload, ip-diff-viewer, ip-lineage-timeline,
    │   │   │                     # ip-map, ip-chart, ip-geo-picker, ip-confirm-dialog …
    │   │   ├── directives/
    │   │   ├── pipes/            # season.pipe, area.pipe (ha), yield.pipe (q/ha), relative-time.pipe
    │   │   └── utils/
    │   │
    │   └── features/             # one folder per pack section (UX pack Step 3), each lazy-loaded
    │       ├── auth/             # login (1), request access (63), recovery (64), first-login setup (67)
    │       ├── home/             # role-based home (2); planner variant = planning dashboard (35)
    │       ├── knowledge/        # 5–8
    │       ├── registry/         # 9–16
    │       │   ├── variety-list/ · variety-profile/ (tabs as child routes) · variety-compare/
    │       │   ├── register-variety/ · pop-library/ · zones/ · pests/
    │       │   └── registry.routes.ts
    │       ├── data/             # 17–20
    │       ├── review/           # 21–27
    │       ├── advisory/         # 28–34
    │       ├── insights/         # 35–53
    │       ├── admin/            # 54–60
    │       ├── field/            # Extension home, mobile variant (2) and feedback (32)
    │       └── section-overview/ # prototype only: section landing + no-permission state
    │
    ├── mocks/
    │   ├── mock.interceptor.ts   # routes /api/** to fixtures, adds latency, simulates errors
    │   ├── fixtures/             # varieties.json, pops.json, advisories.json, reviews.json,
    │   │                         # districts.geojson, zones.geojson, kpis.json …
    │   └── scenarios/            # empty, error, slow, large-list variants for state testing
    │
    ├── styles/
    │   ├── _tokens.scss          # palette, type scale, spacing, radius, shadows (from Design.md)
    │   ├── _bootstrap-overrides.scss   # Bootstrap Sass variables mapped to tokens
    │   ├── _theme-dark.scss      # [data-bs-theme=dark] overrides
    │   ├── _utilities.scss       # custom utilities via Bootstrap utility API
    │   ├── _components.scss      # styles for ip-* that can't live in component files
    │   └── styles.scss           # entry: tokens → bootstrap → overrides → utilities
    │
    └── environments/
        ├── environment.ts        # useMocks: true
        └── environment.dev.ts · environment.prod.ts
```

### Routing map

Sections and roles follow UX pack Step 3 (menu per role) and the Step 1 matrix. **Master Admin** (prototype addition, to be confirmed) has every route below. Role guards read the Keycloak role; the prototype uses `SessionStore` with a role switcher in the profile menu.

| Path | Section | Roles (menu) |
|---|---|---|
| `/login`, `/request-access`, `/recover` | public | public |
| `/` → role home | — | Planner and Leadership → `/home`; Reviewer → `/review`; Contributor → `/data`; Extension → `/field/today` (mobile) or `/advisory`; Admin → `/admin` |
| `/home` | planning dashboard (35) | master, planner, leadership (others redirected to their home) |
| `/{section}/screen/{no}` | planned-screen page for any pack screen not built yet | same roles as the section |
| `/knowledge/**` | Knowledge | reviewer, contributor, planner, extension, admin |
| `/registry/varieties`, `/registry/varieties/:seedId/:tab` | Registry | reviewer, contributor, planner, extension, admin |
| `/data/**` | Data | contributor, admin |
| `/review/**` | Review | reviewer, admin, leadership (annual review only) |
| `/advisory/**` | Advisory | extension, admin; planner read-only |
| `/insights/**` | Insights | reviewer, planner, extension (weather, soil), admin, leadership |
| `/admin/**` | Admin | admin |
| `/field/**` | Extension mobile home and feedback | extension |
| `/catalogue/**`, `/developers/**` | public catalogue (65), API docs (66) | public, if ICRISAT approves |
