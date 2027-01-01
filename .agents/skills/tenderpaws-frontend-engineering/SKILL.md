---
name: tenderpaws-frontend-engineering
description: >-
  Architecture, component boundaries, framework conventions, and verification
  procedures for TenderPaws's Next.js 16, React 19, TypeScript, Tailwind CSS v4,
  PostgreSQL/Drizzle, and Better Auth stack. Use when implementing or reviewing
  frontend features, routes, components, or API integrations in TenderPaws.
---

# TenderPaws Frontend Engineering

## Verified Project Stack (Do Not Replace or Downgrade)

- **Framework:** Next.js `16.5.3` (App Router, `output: "standalone"`)
- **UI Runtime:** React `19.3.1` / `react-dom` `19.3.1`
- **Language:** TypeScript `5.9` (`strict`, `npm.cmd run typecheck`)
- **Styling:** Tailwind CSS `4.3.5` via `@tailwindcss/postcss`
- **Data / Auth / Validation:** Drizzle ORM `0.45.4` + `pg` `8.23.1`, Better Auth `1.7.32` (staff TOTP MFA), Zod `4.6.7`, Sharp `0.35.6`
- **Testing:** Vitest `4.1.12` (+ `@electric-sql/pglite`), Playwright `1.66.1` (+ `@axe-core/playwright` `4.14.1`)

## Mandatory Framework Rule (`AGENTS.md`)

- Before writing any Next.js 16 code, read the relevant guide inside
  `node_modules/next/dist/docs/`. Do not rely on older Next.js 13/14/15 memory.
- Keep `npm.cmd run build` using `--webpack` as configured in `package.json`.

## Tailwind CSS v4 Configuration

`app/globals.css` uses explicit source scanning:
```css
@import "tailwindcss" source(none);
@source "../app";
@source "../components";
```
When adding UI outside `app/` or `components/`, add its `@source` directive. Prefer TenderPaws CSS custom properties (`var(--canvas)`, `var(--forest)`, `var(--teal)`, `var(--sage)`, `var(--beige)`, `var(--radius-*)`) over hardcoded hex colors.

## Server vs. Client Component Separation

- Default every page, layout, shell, and display card to a **React Server Component**.
- Place `"use client"` strictly at interactive leaf islands (navigation menu disclosure/drawer, forms with progressive enhancement, cart drawer/controls, filters, welcome overlay, staff login/logout, clinical forms).
- Pass serializable props from RSCs to client leaves; keep database queries, Drizzle schemas, auth checks, and environment flags server-only.

## Architecture & API Contracts to Preserve

- **Bilingual routing:** `/[locale]/...` driven by `lib/clinic.ts` with `ASSAMESE_APPROVED` gating. Root `/` redirects to `/en`. Keep equivalent language-switch links and per-route metadata.
- **Zero-auth guest clinic flow:** Never require login for appointment requests (`/api/appointments`), contact enquiries (`/api/contact`), or the no-JS fallback (`/en/received`).
- **Staff auth isolation:** Existing staff MFA uses `/api/auth/[...all]` and `/admin/*` (with role checks on every server action and API route). Future adopter auth must stay isolated at `/api/adopter-auth/*` and `/[locale]/adopt/*`.
- **Do not break existing contracts** for `/api/health`, `/api/media/[id]`, `/api/admin/requests`, `/api/admin/requests/[id]`, or `/api/admin/media/[id]`.
- **Modular component layout** (per `COMPONENT_INVENTORY.md` & `UI_ARCHITECTURE.md`):
  - `components/ui/` — shared buttons, banners, empty states
  - `components/layout/` — `SiteHeader`, `NavLink`, `SiteFooter`
  - `components/entry/` — `MascotWelcomeOverlay`
  - `components/public/` — landing/clinic sections & hero
  - `components/shop/` — catalogue, gallery, cart, checkout
  - `components/adoption/` — hero, filters, pet cards, adopter auth & forms
  - `components/admin/` and `components/doctor/` — role-scoped portals

## Responsive, Performance & Windows Shell Standards

- Mobile-first breakpoints: 320–390px single-column (actions above hero photo), 768px tablet adaptation, 1024px+ desktop split (`5:7` hero, `1240px` max).
- Target budgets (from `ACCESSIBILITY_PERFORMANCE.md`): Mobile LCP `< 2.5s` (baseline `2.36s`), Desktop Performance `100`, CLS `< 0.002`.
- Keep dependencies lean: do not add heavy animation/3D packages without explicit approval; prefer CSS/View Transitions and pre-rendered WebP assets.
- On Windows PowerShell where script execution policy blocks `.ps1` shims, run:
  - `npm.cmd run typecheck`
  - `npm.cmd run lint`
  - `npm.cmd test`
  - `npm.cmd run build`
  - `npm.cmd run e2e` (when server + browser are configured)
