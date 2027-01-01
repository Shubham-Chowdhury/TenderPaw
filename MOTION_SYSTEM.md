# TenderPaws — Motion System Architecture

> **Status:** Foundation installed and ready. **No assumed animations have been added to existing pages.** Actual animation sequences will be designed and wired once visual and motion references are supplied.

---

## 1. Library Evaluation & Compatibility Report

| Package | Installed Version | License | Peer Compatibility | Verdict |
| --- | --- | --- | --- | --- |
| `gsap` | `^3.15.1` | GreenSock Standard "no charge" license (`https://gsap.com/standard-license`) | Zero peer deps; includes built-in TypeScript definitions (`types/index.d.ts`) | **Installed & Verified** |
| `@gsap/react` | `^2.1.2` | GreenSock Standard License | `gsap: ^3.12.5`, `react: >=17` — compatible with React `19.3.1` & Next.js `16.5.3` | **Installed & Verified** |

### Why GSAP + `@gsap/react` fits TenderPaws
- **React 19 Strict Mode & App Router safe:** `useGSAP()` wraps animations in `gsap.context()` and reverts every tween, timeline, and `ScrollTrigger` automatically on unmount or route changes.
- **No paid plugins needed:** `ScrollTrigger`, `Flip`, `SplitText`, etc. are free under GreenSock's standard license.
- **CSP compatible:** GSAP runs as bundled client JavaScript inside `'self'` with zero external CDNs or inline script violations (compatible with `proxy.ts`).
- **SSR & Mobile safe:** All GSAP modules live under `"use client"`, `ScrollTrigger.config({ ignoreMobileResize: true })` prevents mobile address-bar jitter/CLS, and `app/layout.tsx` remains a Server Component.

### When to use GSAP vs. CSS vs. View Transitions
| Interaction Type | Recommended Engine | Rationale |
| --- | --- | --- |
| Complex multi-step timelines, hero choreography, scroll-scrubbed stories | **GSAP + `ScrollTrigger`** (`lib/motion/presets.ts`, `MotionSlot`) | Frame-accurate control, sequencing, batching, and automatic `gsap.matchMedia()` cleanup |
| Simple hover lift, media zoom, focus rings, active nav pills, FAQ chevrons | **Native CSS transitions** (`app/globals.css` opt-in `.motion-*` classes) | Zero JS cost, compositor-only, instant reduced-motion gating |
| Lightweight stateful route/view transitions | **CSS View Transitions** (`vercel-react-view-transitions` skill) or `createPageTransition` | Native feel without duplicating heavy animation runtimes |
| Heavy physics/gesture UI (only if a future reference explicitly needs it) | Optional `motion` package *(not installed yet)* | Avoid adding redundant animation libraries before references call for it |

---

## 2. Architecture & Module Inventory

```text
app/
  layout.tsx                  # Server Component mounting <MotionProvider> (0 extra DOM nodes)
  globals.css                 # Opt-in CSS motion tokens & .motion-* utilities (no auto-animation)
lib/motion/
  tokens.ts                   # Pure durations, easings, distances, staggers, media queries, allowlist
  gsap.ts                     # Client singleton registering useGSAP + ScrollTrigger safely
  reduced-motion.ts           # SSR-safe usePrefersReducedMotion() + runResponsiveMotion()
  presets.ts                  # Typed factories for all 7 required motion categories
components/motion/
  MotionProvider.tsx          # Route-change ScrollTrigger.refresh() coordinator (zero wrapper DOM)
  MotionSlot.tsx              # Opt-in useGSAP + matchMedia scoped boundary with auto-cleanup
  index.ts                    # Clean barrel export
tests/
  motion.test.ts              # Vitest checks for GSAP resolution, tokens, and compositor allowlist
```

---

## 3. Motion System Capabilities (7 Ready Categories)

All presets are **opt-in**, **compositor-safe** (`opacity`, `autoAlpha`, `x`, `y`, `xPercent`, `yPercent`, `scale`, `rotation`, `clipPath` only), and **short-circuit to the final visible state** when `prefers-reduced-motion: reduce` is enabled.

| # | Category | GSAP Factory (`lib/motion/presets.ts`) | `MotionSlot` Preset | Notes |
| --- | --- | --- | --- | --- |
| 1 | **Entrance animations** | `createEntranceAnimation(targets, opts)` | `"entrance"` | Mount/above-the-fold reveals; clears inline `transform`/`willChange` on complete |
| 2 | **Scroll-triggered reveals** | `createScrollReveal(targets, opts)` | `"scroll-reveal"` | `ScrollTrigger` with `once: true`, `start: "top 85%"`, `fastScrollEnd: true` |
| 3 | **Staggered card animations** | `createStaggerCards(targets, opts)` | `"stagger-cards"` | Supports `ScrollTrigger.batch()` (`batchMax: 4`) for efficient grid reveals |
| 4 | **Image reveals** | `createImageReveal(container, img?, opts)` | `"image-reveal"` | `clipPath` inset + subtle inner scale settle; keeps aspect-ratio boxes (CLS `0`) |
| 5 | **Text animations** | `createTextReveal(targets, opts)` | `"text-reveal"` | Masked `yPercent` + `opacity` reveal inside `.motion-mask` containers |
| 6 | **Page transitions** | `createPageTransition(target, opts)` | `"page-transition"` | Lightweight App Router entry transition (complements CSS View Transitions) |
| 7 | **Hover & interactions** | `createHoverInteraction(el, opts)` | CSS `.motion-lift` / `.motion-media-scale` | Strictly gated behind `(hover: hover) and (pointer: fine)` |

---

## 4. Accessibility, Performance & Route Cleanup Rules

1. **Reduced motion first:**
   - Every `MotionSlot` evaluates `(prefers-reduced-motion: reduce)` via `gsap.matchMedia()` and renders content immediately visible at final coordinates with zero animation when requested.
   - CSS `.motion-*` classes opt into motion inside `@media (prefers-reduced-motion: no-preference)`.
   - Never use global `animation-duration: 0.01ms` hacks or leave content hidden at `opacity: 0`.
2. **Zero layout shifts (CLS = 0) & LCP protection:**
   - Disallowed properties (`top`, `left`, `right`, `bottom`, `width`, `height`, `margin`, `padding`) are excluded from all presets and enforced by `tests/motion.test.ts`.
   - Avoid delaying the LCP hero portrait with long fade-in timers.
   - Keep `clearProps: "transform,willChange"` on completion to free GPU layers.
3. **Clean route navigation:**
   - `MotionSlot` binds `useGSAP(..., { scope, dependencies: [pathname, ...], revertOnUpdate: true })`, guaranteeing every timeline, tween, and `ScrollTrigger` instance reverts cleanly when navigating between routes or unmounting in React 19 Strict Mode.
   - `MotionProvider` calls `ScrollTrigger.refresh()` once per route transition after `document.fonts.ready` settles inside `requestAnimationFrame`.
4. **No premature choreography:**
   - Existing clinic components (`HeroSection`, `VisitBand`, `FaqAccordion`, `ClinicLocationCard`, `SiteHeader`, `SiteFooter`, `request-form.tsx`) were **not** animated yet. Once you share your visual and motion references, we will tune `tokens.ts` and compose exact timelines inside `<MotionSlot>` / custom `"use client"` wrappers.

---

## 5. Dependencies Added

- **`gsap`**: `^3.15.1` (production dependency in `package.json`)
- **`@gsap/react`**: `^2.1.2` (production dependency in `package.json`)
- Audit result: `added 2 packages, found 0 vulnerabilities`.
- Database schemas (`db/**`), backend APIs (`app/api/**`), auth (`lib/auth.mjs`), and security headers (`proxy.ts`): **unchanged**.
