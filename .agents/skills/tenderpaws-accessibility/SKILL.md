---
name: tenderpaws-accessibility
description: >-
  WCAG 2.2 AA accessibility auditing and remediation rules tailored to
  TenderPaws, preserving the project's 0-violation axe-core and Lighthouse 100
  baseline. Use when auditing UI code, running axe/Playwright checks, or
  building accessible forms, navigation, dialogs, and bilingual pages.
---

# TenderPaws Accessibility

Maintain TenderPaws's verified baseline documented in
`ACCESSIBILITY_PERFORMANCE.md`: **0 violations across 58 axe-core scans** (WCAG
2.0/2.1 A/AA, WCAG 2.2 AA, best practices) and **Lighthouse Accessibility 100**.

## Verified Contrast Rules

- **Forest `#173D30` on Ivory/Canvas `#FAF6EE`:** `~10.9:1` (AAA) — headings, primary controls.
- **Charcoal `#25312C` on Ivory/Canvas `#FAF6EE`:** `~12.3:1` (AAA) — body text.
- **Red `#B83D3B` on Ivory/Canvas `#FAF6EE`:** `~5.0:1` (AA) — error text (always paired with text labels, never color alone).
- **Gold `#D4B886` on Forest `#173D30`:** `~6.3:1` (AA+) — dark-band links & CTAs.
- **Hill / Sage Accent (`#789582`, `#87A88D`) on light backgrounds:** decorative only (`< 3:1` on ivory). Never use for body text or essential labels.
- Whenever introducing a new token pairing, compute and verify WCAG contrast (`>= 4.5:1` normal text, `>= 3:1` large text & UI components/borders).

## Core Interactive & Semantic Standards

1. **Keyboard & Focus:**
   - Visible high-contrast focus ring (`:focus-visible { outline: 3px solid var(--red); outline-offset: 3px; }`).
   - Working skip link (`.skip`) as the first tabbable element targeting main content.
   - Escape closes disclosures/menus/drawers (`MobileMenu`, `CartDrawer`, `MascotWelcomeOverlay`) and returns focus to the trigger.
   - Tab order follows visual reading order across mobile and desktop breakpoints.
2. **Touch Targets & Motion:**
   - Minimum `48px` height/target on buttons, inputs, links, nav items, and disclosure summaries (exceeds WCAG 2.2 Target Size Minimum `24px`).
   - Wrap transitions/animations so `prefers-reduced-motion: reduce` disables non-essential motion cleanly.
3. **Landmarks, Headings & Navigation:**
   - Every navigation landmark (`<nav>`) has a distinct accessible name (`aria-label`).
   - Logical heading hierarchy (`h1` -> `h2` -> `h3`) with no skipped levels per view.
   - Current route marked with `aria-current="page"`.
   - Inline prose/form links remain visibly underlined (`text-decoration-thickness: 1.5px; text-underline-offset: 4px;`).
4. **Forms & Status Announcements:**
   - Persistent native `<label>` elements on all inputs (never placeholder-only).
   - Validation sets `aria-invalid="true"`, links field error messages with `aria-describedby`, renders a clear error summary (`role="alert"`), and focuses the first invalid control.
   - Async submission / confirmation feedback uses `role="status"` or `role="alert"`.
   - Preserve selectable phone numbers and street addresses as real text.
5. **Bilingual & Media Accessibility:**
   - Accurate `<html lang="en">` / `lang="as"` attributes (and `lang` overrides on language-switcher links).
   - Meaningful `alt` text on pet/service photos; `alt=""` on purely decorative illustrations.

## Audit Workflow

1. Run automated Playwright + `@axe-core/playwright` checks (`npm.cmd run e2e`) when the app server is running.
2. Use Chrome DevTools MCP alongside the `a11y-debugging` skill for live accessibility tree, focus, contrast, and ARIA checks.
3. Manually confirm keyboard-only navigation at `320px`, `390px`, and `1440px` (skip link, menu Escape, invalid phone focus, receipt focus, modal/drawer traps).
4. Record exact rule IDs, scan counts, and tested viewports. Note limitations honestly (lab axe scans do not replace physical screen-reader testing).
