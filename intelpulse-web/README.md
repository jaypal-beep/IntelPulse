# IntelPulse web (frontend prototype)

Angular 21 (LTS) + Bootstrap 5.3.9, Roboto. All data is sample data from `public/mocks` (see `src/mocks/mock-api.interceptor.ts`).

## Requirements
- Node.js 20.19+, 22.12+ or 24+ (Angular 21). Moving to Angular 22 later needs Node 24.15+ and `ng update`.

## Run
```
npm install
npm start
```
Open http://localhost:4200

## Screens
| Route | Screen |
|---|---|
Screen numbers follow the UX pack (`../UX`, Step 3).

| Route | Screen |
|---|---|
| `/home` | 35 · Planning dashboard (State Planner and Leadership home) |
| `/registry/varieties` | 9 · Varieties (filters, sort, compare tray work) |
| `/registry/varieties/IP-PP-0142` | 10 · Variety profile, Overview tab |
| `/field/today` | 2 · Extension Officer home, mobile variant |
| `/knowledge`, `/registry`, `/data`, `/review`, `/advisory`, `/insights`, `/admin` | Section pages: every pack screen with priority and built status; no-permission state for other roles |

**Master Admin** is the default role and sees every section. Each section in the side menu expands to list all its pack screens; unbuilt ones open a planned-screen page (`/{section}/screen/{no}`).

**Switch role:** click the avatar (top right) and pick one of the 7 roles. Each lands on its own home and sees its own menu. The role is kept until the tab closes.

## Where things are
- Design tokens: `src/styles/_tokens.scss` → Bootstrap overrides → `--ip-*` CSS variables
- Shared chips: `src/app/shared/components`
- Sidebar items, roles and homes: `src/app/core/nav/nav.config.ts`
- Active role: `src/app/core/session/session.store.ts`
- Pack screen inventory: `src/app/core/nav/sitemap.ts`
- Draft API contracts: `src/app/core/models`
