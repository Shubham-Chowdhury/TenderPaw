# TenderPaws — Design & Frontend Reference Repositories

All repositories below were verified reachable via `git ls-remote <repo> HEAD` (GitHub REST API was temporarily rate-limited with `HTTP 403` for unauthenticated calls). Companion npm package versions and peer dependencies were checked live via `npm.cmd view`.

---

## 1. Repository Evaluation Matrix

| Repository | Reachable | Verified HEAD Commit | Companion npm Version | React 19.3.1 / Next 16.5.3 / TW v4 Compatibility | Classification | Action Taken |
| --- | --- | --- | --- | --- | --- | --- |
| [`nextlevelbuilder/ui-ux-pro-max-skill`](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) | Yes | `c5bf3c9af7498dd38ffc0cf74b3c244208d42ea6` | `uipro-cli@2.2.3` / `ui-ux-pro-max-cli@2.15.0` | Framework-agnostic skill + local Python 3.12 search DB | **Skills to install** | Installed `ui-ux-pro-max` and `design-system` into `.agents/skills/` (no project deps added) |
| [`vercel-labs/agent-skills`](https://github.com/vercel-labs/agent-skills) | Yes | `18e8440f8e9eebe072fe1617bf19af957e942a97` | `skills@1.13.1` (CLI installer) | Explicitly targets modern React 19 & Next.js App Router | **Skills to install** | Installed `web-design-guidelines`, `vercel-react-best-practices`, `vercel-composition-patterns`, `vercel-react-view-transitions` |
| [`anthropics/skills`](https://github.com/anthropics/skills) *(bonus official source)* | Yes | `719bc4d770751e89b8937629f83a2f87bcdef070` | N/A | Framework-agnostic design skill | **Skills to install** | Installed `frontend-design` into `.agents/skills/` |
| [`shadcn-ui/ui`](https://github.com/shadcn-ui/ui) | Yes | `00d00f6a6c64c5854dcfa5be1351d9f00c57383c` | `shadcn@4.24.1` | Supports React 19 & Tailwind v4 copy-in components | **Component reference** | Configured official `shadcn` MCP server (`shadcn@latest mcp`) — did **not** modify `package.json` or initialize components yet |
| [`motiondivision/motion`](https://github.com/motiondivision/motion) | Yes | `50300ac431f071ce3cc063a16f4712bcbac0e99f` | `motion@15.1.0` | Compatible: `react: ^18 \|\| ^19`, `react-dom: ^18 \|\| ^19` | **Animation reference / Optional dep** | **Not installed.** Use CSS + `vercel-react-view-transitions` first; add `motion` only if complex gesture/layout animations are approved later |
| [`storybookjs/storybook`](https://github.com/storybookjs/storybook) | Yes | `53a15bc3d2792e0ced8871629c2adb2b05dfd924` | `storybook@11.1.2` | Compatible peer: `@types/react: ^18 \|\| ^19` (note: separate bundler overhead) | **Optional dev tool (deferred)** | **Not installed.** Unnecessary overhead while app has ~11 UI files; reconsider once `components/` library expands |
| [`microsoft/playwright`](https://github.com/microsoft/playwright) | Yes | `caf60ae7e953a04aca123fe2a356d2b2d7a81c00` | `@playwright/test@1.66.1` (already installed), `@playwright/mcp@0.0.88` | Already installed in `devDependencies` alongside `@axe-core/playwright@4.14.1` | **Testing tool (active)** | Configured `@playwright/mcp@latest` (`--browser=chrome`) for live browser QA alongside existing `e2e/` suite |
| [`lucide-icons/lucide`](https://github.com/lucide-icons/lucide) | Yes | `3a60c05e8923a2a8467d197a3d1d8ab0adc75ae1` | `lucide-react@1.98.0` | Compatible: `react: ^16.5 \|\| ^17 \|\| ^18 \|\| ^19` | **Optional icon dependency** | **Not installed yet.** Safe drop-in to add when redesign begins (zero conflict with Tailwind v4 / React 19) |
| [`pmndrs/react-three-fiber`](https://github.com/pmndrs/react-three-fiber) | Yes | `d23a8b4b6415ba8df3516a37d379c076c5343e28` | `@react-three/fiber@9.8.2` | Peer range `react: >=19 <19.4` matches `19.3.1`, requires `three >=0.156` | **Optional dependency (deferred)** | **Not installed.** Per `UI_ARCHITECTURE.md`, TenderPaws intentionally uses pre-rendered 3D Dog & Cat WebP mascots (`public/mascots/*.webp`) + subtle CSS motion to protect mobile LCP (`< 2.5s`) and CSP compliance |

> **Additional note on `vercel-labs/next-skills`:** Reachable (`c522619e45aa3492fd2bfc916b308b275eff7798`), but Next.js 16 bundles authoritative, version-matched docs directly at `node_modules/next/dist/docs/` (confirmed present in this project). `tenderpaws-frontend-engineering` enforces consulting those local docs directly instead of duplicating stale rules.

---

## 2. Why Nothing Was Blindly Cloned or Added to `package.json`

- Keeps TenderPaws's production bundle, `package.json`, `package-lock.json`, and CI fast and clean.
- Avoids introducing WebGL/Three.js (`react-three-fiber`) or Storybook build overhead before actual redesign work begins.
- Uses MCP (`shadcn`, `playwright`, `chrome-devtools`) and lightweight copied agent skills (`.agents/skills/`) to provide full design intelligence, component discovery, and visual testing without polluting application dependencies.
