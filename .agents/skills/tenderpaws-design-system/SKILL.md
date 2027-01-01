---
name: tenderpaws-design-system
description: >-
  Authoritative design tokens, typography, spacing, imagery, illustration, and
  3D mascot rules for the TenderPaws pet-care ecosystem. Use when designing,
  styling, reviewing, or creating UI components, pages, banners, or themes in
  TenderPaws.
---

# TenderPaws Design System

Ground every visual decision in `app/globals.css`, `DESIGN_SYSTEM.md`, and
`UI_ARCHITECTURE.md`. Do not invent competing palettes or generic SaaS styles.

## Color Tokens (`app/globals.css`)

| Role | Token | Value | Usage & Contrast |
| --- | --- | --- | --- |
| Primary canvas | `--canvas` / `--ivory` | `#faf6ee` | Warm cream page background |
| Secondary surface | `--beige` | `#efe6d5` | Soft beige blocks, pills, mockup frames |
| Sage surface | `--sage` / `--mist` | `#dce7da` / `#e3ece1` | Calm clinic/pet cards, active nav pills, status banners |
| Sage accent | `--sage-accent` | `#87a88d` | Borders & decoration only (never body text on light bg; ~2.98:1 decorative rule from `DESIGN_SYSTEM.md`) |
| Elevated surface | `--surface` | `#ffffff` | Crisp cards inside colored surfaces; **avoid flat nested cards** |
| Primary heading / dark band | `--forest` | `#173d30` | Headings, dark bands, footer (`10.94:1` on ivory) |
| Primary action / link | `--teal` / `--teal-hover` | `#174a43` / `#216158` | Primary buttons, links, active borders |
| Body text | `--ink` / `--ink-muted` | `#25312c` / `#4b5d56` | Readable AAA body text (`12.29:1` on ivory) |
| Warm accent | `--gold` / `--gold-light` | `#d4b886` / `#ead7b3` | Eyebrow rules, dark-surface CTAs & links (`6.30:1` on forest) |
| Error / destructive | `--red` / `--red-hover` / `--red-soft` | `#b83d3b` / `#972f2d` / `#faeae8` | Errors with text labels (`5.07:1` on ivory), focus rings, destructive actions |
| Borders | `--line` / `--input-border` | `#c4d1c4` / `#788b7e` | Subtle card dividers and accessible form field borders |

## Typography (Self-Hosted Variable Fonts)

- **Display / Headings (`h1`, `h2`, `h3`, `.brand`):** `Fraunces, Assam, Georgia, serif` (weight `500`, tight `-0.03em` tracking, fluid `clamp(2.35rem, 5.5vw, 4.75rem)` for `h1`).
- **Body & UI:** `DM, Assam, sans-serif` (16px base, `1.55–1.6` line-height, `overflow-wrap: anywhere`).
- **Assamese (`:lang(as)`):** `Assam, DM, sans-serif` (Noto Sans Bengali subset `U+0980-09FF`). Always allow natural heading wrapping and verify `ৰ` / `ৱ`, conjuncts, and numerals on Android/mobile.

## Spacing, Layout & Radii

- Container: `.wrap { width: min(92%, 1240px); margin-inline: auto; }` with 16px+ mobile gutters.
- Spacing rhythm: 8px increments.
- Interactive controls: minimum `48px` height (`min-height: 48px`) for buttons, nav links, inputs, and disclosure summaries.
- Rounded geometry:
  - `--radius-sm: 0.75rem` (inputs, cards images, menu rows)
  - `--radius-md: 1.25rem` (standard cards, forms, menus)
  - `--radius-lg: 1.75rem` (hero frames, showcase containers)
  - `--radius-pill: 9999px` (buttons, nav links, hours/status/species pills)
- Signature organic motif: hero portrait frame uses asymmetric bottom-right curve (`1.25rem 1.25rem 3.5rem 1.25rem`).
- Shadows: soft forest-tinted elevation (`--shadow-soft`, `--shadow-card`, `--shadow-menu`), never harsh pure black.

## Imagery, Illustrations & 3D Mascot Branding

- **Photography:** Natural daylight, warm eye-level pet portraits with headroom for narrow mobile crops. Serve WebP variants (`640px`, `960px`, `1280px`) with explicit dimensions or `aspect-ratio` (`1.25` hero, `4 / 3` cards) to keep CLS `< 0.002`.
- **Adoption states:** Illustrated warm hero banner on `/[locale]/adopt`, friendly rounded pet cards, soft species pills (Dog / Cat), and clear trait chips (`Vaccinated`, `Neutered`, `Good with kids`). Never fabricate testimonials, ratings, or unverified clinic claims.
- **3D Mascots:** Use high-craft pre-rendered 3D Dog & Cat mascot WebP assets (`public/mascots/dog-3d.webp`, `public/mascots/cat-3d.webp`) with subtle CSS float/fade motion — **do not** introduce heavy runtime WebGL/Three.js bundles on public pages. Ensure `MascotWelcomeOverlay` respects `prefers-reduced-motion: reduce`, runs once per session, and provides an instant skip.

## Design Discipline Checklist

- One primary action per screen; keep phone and full street address selectable text.
- Avoid embedded maps on initial load.
- Avoid flat nested `.card` inside `.card` without surface elevation contrast.
- Respect `prefers-reduced-motion: reduce` for every transition and animation.
