---
name: tenderpaws-visual-qa
description: >-
  Browser-based visual QA, screenshot comparison, responsive layout auditing,
  interaction testing, and runtime error verification workflow for TenderPaws.
  Use when visually inspecting pages, checking regressions across breakpoints,
  or verifying UI changes before sign-off.
---

# TenderPaws Visual QA

Run visual QA against a live local server (typically `http://127.0.0.1:3100`
or the configured `APP_ORIGIN`) using **Playwright MCP** and/or **Chrome
DevTools MCP**, plus the existing Playwright suite (`e2e/`).

## Viewport Test Matrix

Inspect every changed route at all 5 breakpoints:

| Label | Viewport (`W × H`) | Focus |
| --- | --- | --- |
| Small mobile | `320 × 568` | Zero horizontal overflow, wrapped headings, 48px tap targets, no clipped controls |
| Standard mobile | `390 × 844` | Hero action order above photo, mobile menu positioning, native date inputs, footer columns |
| Tablet | `768 × 1024` | Grid transitions, nav wrapping, card symmetry |
| Small desktop | `1024 × 768` | Desktop nav fit, 5:7 hero balance, sticky header height |
| Wide desktop | `1440 × 900` | `1240px` max container alignment, image crop framing, whitespace rhythm |

Also verify with **`prefers-reduced-motion: reduce`** enabled.

## Step-by-Step Inspection Workflow

1. **Capture screenshots** (full-page and above-the-fold) for each target route across the viewport matrix using Playwright MCP (`browser_take_screenshot`) or Chrome DevTools MCP (`take_screenshot`).
2. **Compare before/after** screenshots when modifying existing routes: check visual hierarchy, alignment, card padding, border contrast, shadow softness, and rounded corner consistency against `tenderpaws-design-system`.
3. **Check layout & overflow:** verify `document.documentElement.scrollWidth <= window.innerWidth` at every viewport (especially `320px` and Assamese routes where words are longer).
4. **Test real interactions:**
   - Mobile menu: open, verify gap/alignment, click outside, press `Escape`, confirm focus returns to toggle.
   - Navigation: verify `aria-current="page"`, active pill state, and language switcher mapping.
   - Forms (`/en/appointments`, `/en/contact`): submit empty/invalid phone, confirm error summary, `aria-invalid`, linked description, focus moved to first invalid input, values preserved on failure, no sticky element covering mobile inputs.
   - Phone (`tel:`) and map/directions links resolve accurately.
   - Staff portal (`/admin/login`, `/admin`): verify responsive queue vs detail layout and clean empty states.
5. **Inspect typography, spacing & media:**
   - Confirm `Fraunces`, `DM`, and (when active) `Assam` web fonts actually loaded (`document.fonts`).
   - Confirm every `<img>` reports `complete && naturalWidth > 0`, reserved aspect ratio, no stretched or badly cropped pet faces.
   - Check Assamese glyphs (`ৰ`, `ৱ`), conjuncts, and line height on narrow screens.
6. **Check runtime health:**
   - Console: zero errors and zero hydration mismatches.
   - Network: zero unexpected `4xx`/`5xx` requests for scripts, CSS, fonts, or images.
   - Performance (Chrome DevTools MCP): trace LCP, TBT, and CLS on cold mobile load (target LCP `< 2.5s`, CLS `< 0.002`).

## Reporting Format

Record exact tested URL, viewport(s), browser, pass/fail per check, screenshot
locations, console/network errors, and any unverified states (e.g., disabled
locale or unseeded CMS records). Do not claim a page passed if it was not opened
and inspected.
