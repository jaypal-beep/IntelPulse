# Rules — IntelPulse Frontend

> Applies to everyone working on the IntelPulse frontend: designers, frontend developers, and AI assistants. If a rule blocks you, raise it in `Memory.md` under *Decisions needed*; don't silently break it.

---

## 1. Dev rules

1. **Frontend only in this phase.** No backend code. All data comes through typed API services that hit the mock interceptor.
2. **Read before you build.** Check `PRD.md` (scope), `UX-InformationArchitecture.md` (where the screen lives, who can see it), `Design.md` (how it looks) and `Task.md` (is it planned?).
3. **Update `Memory.md`** at the end of every working session: what was done, what is in progress, what's blocked.
4. **One task, one branch.** Branch name: `feat/<area>-<short-name>`, `fix/…`, `docs/…`, `chore/…`.
5. **Conventional commits:** `feat(registry): add variety compare view`.
6. **Pull requests** need: a screenshot (desktop + 375 px), a checklist of states covered (loading, empty, error, no-access), and a passing lint + test run.
7. **No new dependency** without recording it in `Architecture.md` §2.2 with the reason.
8. **No secrets** in the repo, even mock ones that look real. Mock users use obviously fake names and IDs.
9. **Sample data is realistic and marked.** Use real variety names and terms where public (e.g. pigeon pea, black gram, kharif, q/ha), but every mock screen shows a small "Sample data" marker in the prototype.
10. **Scope control.** Anything not in `PRD.md` §5 goes into `Task.md` → *Backlog / change requests*; do not build it.

## 2. General principles

| Principle | What it means here |
|---|---|
| **Context first** | Every list, map and chart respects the global context (crop, season, geography). Never make users re-select it. |
| **Show provenance** | Every recommendation or number that comes from knowledge shows its source badge, status and version. |
| **Role-appropriate** | Users only see navigation and actions they can use. Hide what is not allowed; disable (with a tooltip) only when it is temporarily unavailable. |
| **Design every state** | Each screen has loading (skeleton), empty, error, partial, no-access and success states. |
| **Mobile is a first-class layout** | The field app is designed for 360 px first. Portal screens work down to 768 px; key read-only screens work at 360 px. |
| **Accessible by default** | WCAG 2.1 AA. Keyboard reachable, visible focus, labels, contrast checked (see `Design.md`). |
| **Consistency over cleverness** | Use existing `ip-*` components and Bootstrap patterns. A new pattern needs a design review. |
| **Plain language** | Labels in sentence case, short, domain terms used correctly (see glossary in `UX-InformationArchitecture.md`). |
| **Multilingual-safe** | No text baked into images; no fixed widths on text containers; allow +40% length. |

## 3. Technology and coding standards

### 3.1 Angular
- Angular **22**, **standalone components only**. No NgModules.
- Use **signals** (`signal`, `computed`, `effect`, `input()`, `output()`, `model()`) for component and context state. Use RxJS only for streams (HTTP, debounced search).
- Use the **built-in control flow** (`@if`, `@for` with `track`, `@switch`, `@defer`). No `*ngIf` / `*ngFor` in new code.
- `ChangeDetectionStrategy.OnPush` on every component.
- Use `inject()` instead of constructor injection.
- Lazy-load every feature: `loadChildren: () => import('./features/registry/registry.routes')`.
- Components: **smart (page/container)** in `features/*`, **presentational** in `shared/`. Presentational components take inputs and emit outputs only; no services except pure helpers.
- Typed reactive forms only. Validation messages come from i18n keys.
- No `any`. `strict: true` in `tsconfig`. Models in `core/models` are the contract for the future API.
- No direct DOM access (`document.querySelector`, `ElementRef.nativeElement` mutations) except in map/chart wrappers.
- Unsubscribe automatically: `takeUntilDestroyed()` or the `async` pipe / `toSignal()`.

### 3.2 Bootstrap
- **Bootstrap 5.3.9** from npm, compiled from **Sass source**. Never link the CDN CSS.
- Theme **only** through `_tokens.scss` and `_bootstrap-overrides.scss` (Sass variables and `--bs-*` custom properties). Never edit files in `node_modules`.
- Use **Bootstrap's grid, utilities and components first**. Write custom CSS only when no utility exists; add it via the Bootstrap utility API when it's reusable.
- Interactive widgets come from **ng-bootstrap** (`NgbModal`, `NgbDropdown`, `NgbOffcanvas`, `NgbNav`, `NgbDatepicker`, `NgbTypeahead`, `NgbTooltip`, `NgbToast`). **Do not** import `bootstrap.bundle.js`.
- Dark mode via `data-bs-theme="dark"` on `<html>`; every custom colour must have a dark-mode value.
- Icons: **Lucide** only, through `<ip-icon name="…">` (24 px grid, 2 px stroke, round ends). Always paired with a text label, or give `label` for an icon-only control.

### 3.3 Styling
- SCSS, component-scoped styles; no `::ng-deep` (use CSS custom properties to theme children).
- No hard-coded hex values outside `_tokens.scss`. Use tokens / `var(--ip-*)` / Bootstrap variables.
- Spacing uses Bootstrap's spacer scale (`.p-3`, `.gap-2`); no arbitrary pixel margins.
- Class naming for custom classes: `ip-` prefix, BEM-style: `ip-variety-card__title--muted`.
- Breakpoints: Bootstrap's defaults only (`sm 576`, `md 768`, `lg 992`, `xl 1200`, `xxl 1400`).

### 3.4 Naming conventions

| Item | Convention | Example |
|---|---|---|
| Files | kebab-case + type suffix | `variety-profile.component.ts`, `variety.api.ts`, `context.store.ts` |
| Component selectors | `ip-` prefix | `<ip-status-chip>` |
| Classes / interfaces | PascalCase, no `I` prefix | `Variety`, `PopStage`, `WorkflowStatus` |
| Signals | noun, no `$` | `selectedDistrict`, `varieties` |
| Observables | `$` suffix | `search$` |
| i18n keys | `area.screen.element` | `registry.list.filters.duration` |
| Routes | kebab-case nouns | `/data/upload-history` |
| Mock fixtures | plural kebab-case JSON | `varieties.json` |

### 3.5 Accessibility checklist (every PR)
- [ ] All interactive elements reachable and operable by keyboard, logical tab order
- [ ] Visible focus ring (Bootstrap focus ring, primary-700)
- [ ] Text contrast ≥ 4.5:1, large text / UI parts ≥ 3:1 (use the pairs in `Design.md`)
- [ ] Status never shown by colour alone (icon + text)
- [ ] Form fields have `<label>`; errors linked with `aria-describedby`
- [ ] Images and map/chart have a text alternative or data table
- [ ] Touch targets ≥ 44 × 44 px in the field app
- [ ] axe-core run shows no serious/critical issues

### 3.6 Testing
- Every shared `ip-*` component: unit test + Storybook story with all variants and states.
- Every feature page: test for loading, empty, error and success states using mock scenarios.
- Playwright E2E for the three key journeys in `UX-InformationArchitecture.md` §8.

### 3.7 Performance budgets
- Initial bundle (shell) ≤ 400 kB gzipped; each feature chunk ≤ 250 kB.
- Maps and charts are lazy-loaded with `@defer`.
- Lists > 100 rows use paging or virtual scroll.
- Images: WebP/SVG, explicit width/height.

## 4. Project structure rules
- Follow the folder structure in `Architecture.md` §3 exactly; create new folders only inside an existing layer.
- Dependency direction: `features → shared, core` · `layout → shared, core` · `shared → nothing app-specific` · `core → models only`. **Features never import from other features**; move shared parts to `shared/` or `core/`.
- One component per folder: `.ts`, `.html`, `.scss`, `.spec.ts`, `.stories.ts`.
- Feature routes live in `<feature>.routes.ts`; navigation entries and their required roles live only in `core/nav/nav.config.ts`.
- API services live in `core/api`, one per domain, and return typed models. Pages never call `HttpClient` directly.
- Mock fixtures mirror the API path: `GET /api/varieties` → `mocks/fixtures/varieties.json`.
- Docs live in `/docs` and are updated in the same PR as the change they describe.
