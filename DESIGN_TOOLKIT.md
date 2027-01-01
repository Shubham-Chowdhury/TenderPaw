# TenderPaws — Design & Frontend Toolkit Overview

This document summarizes the autonomous UI/UX design, frontend engineering, visual QA, and accessibility toolkit configured for **TenderPaws**.

> **Status:** Toolkit setup and verification complete. Application source code, database schemas, authentication, and `package.json` were **not** modified. No redesign work has been started.

---

## 1. Project Stack & Compatibility Guardrails

| Layer | Installed Version | Toolkit Guardrail |
| --- | --- | --- |
| Framework | Next.js `16.5.3` (App Router, `output: "standalone"`) | Keep `--webpack` build script; consult `node_modules/next/dist/docs/` before edits (`AGENTS.md`). |
| UI Runtime | React `19.3.1` / `react-dom` `19.3.1` | Do not downgrade React; prefer RSC by default and `"use client"` at leaves. |
| Language | TypeScript `5.9` | Keep strict typechecking (`npm.cmd run typecheck`). |
| Styling | Tailwind CSS `4.3.5` (`@tailwindcss/postcss`) | Keep explicit `@source` directives in `app/globals.css` and CSS custom property tokens. |
| Data / ORM | PostgreSQL + Drizzle ORM `0.45.4` + `pg` `8.23.1` | No schema or migration changes from toolkit setup. |
| Auth / Validation | Better Auth `1.7.32` + Zod `4.6.7` | Preserve staff TOTP MFA (`/api/auth/[...all]`, `/admin/*`) and zero-auth guest clinic booking. |
| Media / Testing | Sharp `0.35.6`, Vitest `4.1.12`, Playwright `1.66.1`, `@axe-core/playwright` `4.14.1` | Keep pre-rendered WebP assets and existing E2E/axe harness. |

> **Windows Shell Note:** PowerShell script execution policy blocks `npm.ps1` and `npx.ps1` on this machine. All shell commands and local stdio MCP entries use `npm.cmd` and `npx.cmd`.

---

## 2. Toolkit Architecture

| Capability | Provided By | Status |
| --- | --- | --- |
| UI/UX design intelligence & style/palette/font database | `ui-ux-pro-max` skill (bundled Python 3.12 search script) | Installed & verified |
| Design token & component spec generation | `design-system` + `tenderpaws-design-system` skills | Installed & verified |
| Distinctive, anti-template visual direction | `frontend-design` skill | Installed & verified |
| Web interface & UX guideline audits | `web-design-guidelines` skill | Installed & verified |
| React 19 / Next.js 16 performance & composition | `vercel-react-best-practices` + `vercel-composition-patterns` + `tenderpaws-frontend-engineering` skills | Installed & verified |
| Transitions & subtle motion | `vercel-react-view-transitions` skill | Installed & verified |
| Component registry discovery & audits | `shadcn` MCP server (`shadcn@latest mcp`) | Configured & live-verified (7 tools) |
| Browser automation, screenshots & E2E verification | `playwright` MCP server (`@playwright/mcp@latest`) + existing `@playwright/test` | Configured & live-verified (25 tools) |
| Deep DevTools inspection, console, CSS, LCP & a11y | `chrome-devtools` MCP server (`chrome-devtools-mcp@latest`) + `chrome-devtools-plugin` (7 skills) | Configured & live-verified (38 tools) |
| Project-specific visual QA & WCAG 2.2 AA rules | `tenderpaws-visual-qa` + `tenderpaws-accessibility` skills | Installed & verified |
| Figma design-to-code & file workflows | `figma` plugin (18 skills + `figma_figma` MCP) | **Authenticated & live-verified** (`whoami` succeeded; `View` seat, `starter` tier) |
| Live library docs lookup (Next.js 16, React 19, Tailwind v4, Drizzle, Better Auth) | `context7` plugin (`context7-mcp` skill + `context7_context7` MCP) | **Installed & live-verified** (`resolve-library-id` succeeded) |
| Modern HTML/CSS/client JS best practices | `modern-web-guidance-plugin` (`modern-web-guidance`, `chrome-extensions` skills) | **Installed & enabled** |
| 21st.dev UI component generation & discovery | `https://21st.dev/api/mcp` | Endpoint reachable (`HTTP 401`); **awaiting user API key** |

---

## 3. Recommended End-to-End Workflow

1. **Plan & Design Tokens:** Activate `tenderpaws-design-system` + `ui-ux-pro-max` + `design-system` (and `figma` once signed in). Preserve TenderPaws's warm cream (`#faf6ee`), soft beige (`#efe6d5`), sage (`#dce7da`), deep forest (`#173d30`), teal (`#174a43`), gold (`#d4b886`), and error red (`#b83d3b`) palette plus `Fraunces` / `DM` / `Assam` fonts.
2. **Discover / Compose UI:** Query `shadcn` MCP for accessible component blueprints (and `21st.dev` once configured). Apply `frontend-design` so adapted components match TenderPaws rather than looking generic.
3. **Implement:** Activate `tenderpaws-frontend-engineering` + `vercel-react-best-practices` + `vercel-composition-patterns` (and `vercel-react-view-transitions` for lightweight transitions). Always read relevant Next.js 16 docs inside `node_modules/next/dist/docs/`.
4. **Verify Visually:** Run `tenderpaws-visual-qa` using **Playwright MCP** and **Chrome DevTools MCP** across `320×568`, `390×844`, `768×1024`, `1024×768`, and `1440×900`, plus `prefers-reduced-motion: reduce`.
5. **Audit Accessibility & Performance:** Run `tenderpaws-accessibility` + `a11y-debugging` + `debug-optimize-lcp` and `npm.cmd run e2e` (with `@axe-core/playwright`) to preserve 0 violations and Mobile LCP `< 2.5s`.

---

## 4. Installed Marketplace Plugins

Both recommended optional plugins are now installed and enabled:

- **Context7** (`antigravity-plugins-partners/plugin/context7`): Live-verified; pulls version-matched documentation for Next.js 16, React 19, Tailwind CSS v4, Drizzle ORM, and Better Auth.
- **Modern Web Guidance** (`antigravity-plugins-official/plugin/modern-web-guidance-plugin`): Enabled; official Google guidance for current web platform and performance best practices.

---

## 5. Related Documentation

- [INSTALLED_SKILLS.md](./INSTALLED_SKILLS.md) — Complete skill inventory and category mapping
- [MCP_CONFIGURATION.md](./MCP_CONFIGURATION.md) — Live MCP verification results and manual login/key setup
- [DESIGN_REFERENCE_REPOSITORIES.md](./DESIGN_REFERENCE_REPOSITORIES.md) — Evaluation of reference GitHub repositories
- [TOOLKIT_SETUP_REPORT.md](./TOOLKIT_SETUP_REPORT.md) — Verification report and required manual actions
