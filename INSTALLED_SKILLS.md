# TenderPaws — Installed Skills Inventory

All project-level skills are stored in a single canonical directory without duplicates:

- **Project skills directory:** `TenderPaw-feature-clinic/.agents/skills/<skill-name>/SKILL.md`
- **Workspace discovery bridge:** `.agents/skills.json` (at `c:\Users\HP\Downloads\TenderPaw-feature-clinic\.agents\skills.json`) referencing `TenderPaw-feature-clinic/.agents/skills` so Antigravity discovers all 11 skills regardless of whether it opens the outer wrapper folder or the nested project root.

---

## 1. Project-Level Skills (11 Unique, Verified)

### A. Upstream Curated Skills (7)

Installed via `npx.cmd -y skills@latest add ... -a antigravity --copy -y --no-lockfile --no-gitignore --no-telemetry` (no `package.json` or lockfile modifications).

| Skill Name | Source Repository | Category Covered | Bytes | Verification |
| --- | --- | --- | ---: | --- |
| `ui-ux-pro-max` | `nextlevelbuilder/ui-ux-pro-max-skill` | 1. UI/UX Pro Max, 4. Design Systems, 6. Responsive Design | 18,973 | Valid `SKILL.md`; bundled Python script `scripts/search.py` verified runnable with Python 3.12.10 |
| `design-system` | `nextlevelbuilder/ui-ux-pro-max-skill` | 4. Design System Generation (3-layer tokens, scales, specs) | 7,706 | Valid `SKILL.md`, unique name |
| `frontend-design` | `anthropics/skills` | 2. Frontend Design (distinctive visual direction, typography, self-critique) | 9,461 | Valid `SKILL.md`, unique name |
| `web-design-guidelines` | `vercel-labs/agent-skills` | 3. Web Design Guidelines, 8. Visual & Interface Review, 5. Accessibility | 2,128 | Valid `SKILL.md`, unique name |
| `vercel-react-best-practices` | `vercel-labs/agent-skills` | 7. React & Next.js Best Practices, 10. Performance Optimization | 7,403 | Valid `SKILL.md`, unique name |
| `vercel-composition-patterns` | `vercel-labs/agent-skills` | 7. React 19 Composition & Reusable Component Architecture | 2,978 | Valid `SKILL.md`, unique name |
| `vercel-react-view-transitions` | `vercel-labs/agent-skills` | 9. Animation & Interaction Design (native React/Next.js View Transitions) | 14,837 | Valid `SKILL.md`, unique name |

> **Security audit note:** During installation, the `skills` CLI printed `SKILLS_AUDIT_SKIPPED` because unauthenticated GitHub API requests hit rate limits. All 7 skills come exclusively from the 3 trusted official/community repositories specified (`nextlevelbuilder/ui-ux-pro-max-skill`, `anthropics/skills`, `vercel-labs/agent-skills`) and were cloned directly via `git`.

### B. Custom TenderPaws Project Skills (4)

Authored specifically for this repository's design tokens, architecture, QA matrix, and accessibility baseline:

| Skill Name | Path | Practical Scope | Bytes |
| --- | --- | --- | ---: |
| `tenderpaws-design-system` | `.agents/skills/tenderpaws-design-system/SKILL.md` | Exact `app/globals.css` warm cream / beige / sage / forest / teal / gold / red tokens, `Fraunces` / `DM` / `Assam` self-hosted fonts, rounded radii, 48px touch controls, WebP pet photography, illustrated adoption states, pre-rendered 3D Dog & Cat mascot rules | 4,524 |
| `tenderpaws-frontend-engineering` | `.agents/skills/tenderpaws-frontend-engineering/SKILL.md` | Next.js `16.5.3`, React `19.3.1`, TypeScript `5.9`, Tailwind v4 explicit `@source`, mandatory `node_modules/next/dist/docs/` check, RSC vs `"use client"` boundaries, `/[locale]` & zero-auth clinic contracts, isolated staff vs adopter auth, Windows `npm.cmd` commands | 4,240 |
| `tenderpaws-visual-qa` | `.agents/skills/tenderpaws-visual-qa/SKILL.md` | `320×568` to `1440×900` viewport matrix + `prefers-reduced-motion`, Playwright & Chrome DevTools screenshot workflow, overflow/font/image/interaction checks, console/network error verification, LCP/CLS targets | 3,519 |
| `tenderpaws-accessibility` | `.agents/skills/tenderpaws-accessibility/SKILL.md` | WCAG 2.2 AA rules preserving TenderPaws's 0-violation baseline (58 axe scans, Lighthouse 100), verified contrast ratios, keyboard/Escape/focus return, distinct landmarks, bilingual `lang` attrs, accessible forms | 3,751 |

---

## 2. Pre-Existing Global Plugin Skills Relevant to UI/UX

These skills were already installed globally under `C:\Users\HP\.gemini\config\plugins\` and are **not** duplicated in `.agents/skills/`:

| Plugin | Version / State | Relevant Skills |
| --- | --- | --- |
| `chrome-devtools-plugin` | `1.14.0` (enabled) | `a11y-debugging`, `chrome-devtools`, `cookie-debugging`, `debug-optimize-lcp`, `inspect-in-devtools`, `memory-leak-debugging`, `troubleshooting` |
| `figma` | Enabled (**MCP authenticated & live-verified**) | `figma-design-to-code`, `figma-generate-design`, `figma-generate-library`, `figma-code-connect`, `figma-implement-motion`, `figma-use`, `figma-use-motion`, `figma-3d-transforms`, `figma-shaders`, `figma-create-new-file`, `figma-code-workflows`, `figma-generate-diagram`, `figma-spec`, `figma-swiftui`, `figma-use-figjam`, `figma-use-slides`, `figma-weave-workflows`, `figma-generative-plugins` |
| `context7` | Enabled (**MCP live-verified**) | `context7-mcp` |
| `modern-web-guidance-plugin` | Enabled | `modern-web-guidance`, `chrome-extensions` |
| `gemini-api` | Enabled | `gemini-api-cli`, `gemini-api-dev`, `gemini-embeddings-rag`, `gemini-live-api-dev`, `gemini-omni-flash-api`, `genie-4-live-world` |

> **Global loose skills (`~/.gemini/config/skills/`):** None.

---

## 3. Requested Category Coverage Check (10 / 10)

| # | Requested Category | Covered By |
| --- | --- | --- |
| 1 | UI/UX Pro Max | `ui-ux-pro-max` |
| 2 | Frontend Design | `frontend-design` |
| 3 | Web Design Guidelines | `web-design-guidelines` |
| 4 | Design System Generation | `design-system`, `tenderpaws-design-system` |
| 5 | Accessibility Auditing | `tenderpaws-accessibility`, `a11y-debugging` (plugin), `web-design-guidelines` |
| 6 | Responsive Design | `ui-ux-pro-max`, `tenderpaws-visual-qa`, `tenderpaws-frontend-engineering` |
| 7 | React & Next.js Best Practices | `vercel-react-best-practices`, `vercel-composition-patterns`, `tenderpaws-frontend-engineering` |
| 8 | Visual Design & Interface Review | `frontend-design`, `web-design-guidelines`, `tenderpaws-visual-qa` |
| 9 | Animation & Interaction Design | `vercel-react-view-transitions`, `figma-implement-motion` (plugin), `figma-use-motion` (plugin) |
| 10 | Frontend Performance Optimization | `vercel-react-best-practices`, `debug-optimize-lcp` (plugin), `memory-leak-debugging` (plugin) |

---

## 4. Duplicate & Conflict Check

- **Duplicate directories (`.agent/` vs `.agents/`):** None found (`False`).
- **Duplicate skill names inside `.agents/skills/`:** 0 conflicts (11 unique names).
- **Collisions with global plugin skills:** 0 collisions.
- **Collisions with global loose skills:** 0 collisions (folder empty).
