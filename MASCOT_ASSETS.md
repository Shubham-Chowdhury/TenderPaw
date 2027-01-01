# TenderPaws Golden-Cream Puppy Mascot — Animation-Ready Asset Guide

Strict identity-locked production asset package for the **TenderPaws Golden-Cream Puppy Mascot**, exported in both **transparent PNG** and **lossless alpha-preserving WebP** under `public/mascots/golden-puppy/`.

- **Canonical rig canvas:** `960 × 1140 px` (`320 × 380 pt @3x`)
- **Rigging metadata:** [`public/mascots/golden-puppy/rig-manifest.json`](./public/mascots/golden-puppy/rig-manifest.json)
- **Visual pivot & z-index diagram:** [`public/mascots/golden-puppy/tp-mascot-rig-pivots-guide.png`](./public/mascots/golden-puppy/tp-mascot-rig-pivots-guide.png)
- **Source character cleanup:** Stray bottom-right sparkle watermark removed from the master render before slicing.
- **No app pages modified:** Ready for GSAP integration whenever you approve wiring it into the welcome screen.

---

## 1. Automated & Visual QA Summary

- **Total assets verified (`sharp`):** **66 / 66 passed** (30 transparent PNGs + 30 lossless WebPs + 4 editable SVGs)
- **Total raster size:** `11.72 MB` PNG → **`6.98 MB` lossless WebP** (`-40.4%`, full alpha preserved)
- **Transparency check:** `hasAlpha === true` and all 4 corner pixels `alpha === 0` on every single PNG and WebP
- **Visual checks:**
  - Every individual part inspected on neutral checkerboard: zero white/colored backgrounds, zero cropped fur/ears/tail/paws, clean connected-component tongue cutout, razor-sharp stitched green bandana.
  - Re-assembled rig (`assembly_compare.png`) inspected side-by-side against original master: **zero neck/bandana gap**, clean ear/tail overlap, smooth closed-eye swap with per-eye rim color-matching.

---

## 2. Modular Rig Layers & Pivot Coordinates

All coordinates are on the canonical **`960 × 1140 px`** transparent master canvas (also available as CSS percentages in `rig-manifest.json`).

| Z | Layer | Parent | File Stem (`.png` / `.webp`) | Export Size | Offset `(x, y)` | CSS Box (`left / top / width / height`) | Pivot (`transformOrigin`) | Notes |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| `30` | `tail` | `body` | `tp-mascot-tail` | `216 × 288` | `(660, 403)` | `68.75% / 35.351% / 22.5% / 25.263%` | `28.7% 71.18%` | Soft feathered rump overlap tab for seamless wagging |
| `40` | `body` | `root` | `tp-mascot-body` | `780 × 660` | `(110, 462)` | `11.458% / 40.526% / 81.25% / 57.895%` | `47.44% 88.33%` | All 4 paws + continuous chest fur gradient behind bandana & rump behind tail |
| `50` | `bandana` | `body` | `tp-mascot-bandana` | `495 × 246` | `(178, 517)` | `18.542% / 45.351% / 51.562% / 21.579%` | `49.7% 36.99%` | Forest-green `#174A43` stitched bandana with cream paw emblem |
| `60` | `head` | `body` | `tp-mascot-head` | `660 × 630` | `(86, 47)` | `8.958% / 4.123% / 68.75% / 55.263%` | `51.21% 84.29%` | Clean closed-eyelid base under eye layer + dark inner-mouth shadow behind tongue |
| `65` | `ear-l` | `head` | `tp-mascot-ear-l` | `234 × 345` | `(88, 99)` | `9.167% / 8.684% / 24.375% / 30.263%` | `70.09% 22.9%` | Viewer's left ear with root overlap |
| `65` | `ear-r` | `head` | `tp-mascot-ear-r` | `234 × 354` | `(575, 162)` | `59.896% / 14.211% / 24.375% / 31.053%` | `24.36% 10.17%` | Viewer's right ear with root overlap |
| `70` | `eyes-open` | `head` | `tp-mascot-eyes-open` | `360 × 168` | `(246, 208)` | `25.625% / 18.246% / 37.5% / 14.737%` | `50% 50%` | Pixel-aligned open eyes |
| `70` | `eyes-closed` | `head` | `tp-mascot-eyes-closed` | `360 × 168` | `(246, 208)` | `25.625% / 18.246% / 37.5% / 14.737%` | `50% 50%` | Pixel-aligned closed eyelids (per-eye color-matched) |
| `75` | `tongue` | `head` | `tp-mascot-tongue` | `204 × 216` | `(269, 431)` | `28.021% / 37.807% / 21.25% / 18.947%` | `57.35% 18.98%` | Single connected pink `#FF93A3` component (zero scraps) |

- **Full-body transparent master render:** `tp-mascot-golden-master.png` & `.webp` (`960 × 1140 px`)

---

## 3. Additional Full-Body Transparent Expressions (`expressions/`)

All normalized to **`960 × 1140 px`** matching the master silhouette for instant state swaps:

| Expression | Files (`.png` / `.webp`) | Description |
| --- | --- | --- |
| `default` | `tp-mascot-golden-master` | Cheerful open-mouth smile, bright open eyes |
| `happy` | `expressions/tp-mascot-expr-happy` | Squinted smiling crescent eyes, wide welcoming grin |
| `curious` | `expressions/tp-mascot-expr-curious` | Gentle closed-mouth smile, lifted brows, slight head tilt |
| `calm` | `expressions/tp-mascot-expr-calm` | Peacefully closed curved eyelids, soft serene smile |

---

## 4. Sequential Animation Frames (`sequences/`)

Every frame is an **individual transparent PNG + lossless WebP** (no contact-sheet substitute):

| Sequence | Directory | Frames | Frame Size | Suggested Timing | Notes |
| --- | --- | ---: | --- | --- | --- |
| **Blinking** | `sequences/blink/tp-mascot-blink-01..05` | 5 | `360 × 168 px` | `16 fps` | Aligned to eye slot `(246, 208)`: open → 65% → 25% → closed → 55% |
| **Tail Wag** | `sequences/tail-wag/tp-mascot-tail-wag-01..06` | 6 | `280 × 320 px` | `12 fps` | Shared pivot `[96, 232]`, angles `-9° → -3° → +4° → +11° → +5° → -4°` |
| **Breathing** | `sequences/breathing/tp-mascot-breath-01..06` | 6 | `960 × 1140 px` | `3 fps` (`2.4s` loop) | Full-body sine cycle composited from modular layers with follow-through |

---

## 5. Editable Brand & Decorative SVGs (`svg/`)

- `svg/tp-logo-paw.svg` — Draw-on stroke paw emblem (`viewBox="0 0 64 58"`, `#174A43`)
- `svg/tp-decor-paw-float.svg` — Floating sage paw accent (`viewBox="0 0 40 38"`, `#DCE7DA`)
- `svg/tp-decor-botanical-l.svg` — Left botanical sprig (`viewBox="0 0 140 200"`, `#DCE7DA`)
- `svg/tp-decor-botanical-r.svg` — Horizontally mirrored right botanical sprig (`viewBox="0 0 140 200"`, `#DCE7DA`)

---

## 6. GSAP + `@gsap/react` DOM Rig Integration Snippet

Plug directly into TenderPaws's installed motion system (`lib/motion/gsap.ts` + `lib/motion/reduced-motion.ts`) using `rig-manifest.json` percentages so the rig scales cleanly at any width with **zero layout shift**:

```tsx
"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/motion/gsap";
import { runResponsiveMotion } from "@/lib/motion/reduced-motion";
import manifest from "@/public/mascots/golden-puppy/rig-manifest.json";

const BASE = "/mascots/golden-puppy/";

export function GoldenPuppyRig({ className }: { className?: string }) {
  const scopeRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const root = scopeRef.current;
      if (!root) return;

      const mm = runResponsiveMotion(root, ({ reduceMotion }) => {
        if (reduceMotion) return;

        // Breathing loop (Body + Bandana follow-through + Head + Ears + Tongue)
        gsap.to(".tp-rig-body", {
          scaleY: 1.018,
          scaleX: 1.008,
          y: -2,
          duration: 2.4,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });
        gsap.to(".tp-rig-bandana", {
          y: -2.5,
          duration: 2.4,
          delay: 0.08,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });
        gsap.to(".tp-rig-head", {
          y: -3,
          rotation: 1.2,
          duration: 2.4,
          delay: 0.12,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });
        gsap.to(".tp-rig-ear-l", {
          rotation: -3.5,
          duration: 2.8,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });
        gsap.to(".tp-rig-ear-r", {
          rotation: 3,
          duration: 3.1,
          delay: 0.35,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });
        gsap.to(".tp-rig-tail", {
          rotation: 9,
          duration: 0.42,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });
        gsap.to(".tp-rig-tongue", {
          scaleY: 1.045,
          duration: 1.2,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });

        // Randomized blink (cross-swap open/closed frames with zero ghost eyes)
        const blink = () => {
          gsap
            .timeline({
              onComplete: () => {
                gsap.delayedCall(gsap.utils.random(2.6, 5.4), blink);
              },
            })
            .set(".tp-rig-eyes-open", { opacity: 0 })
            .set(".tp-rig-eyes-closed", { opacity: 1 })
            .to({}, { duration: 0.14 })
            .set(".tp-rig-eyes-closed", { opacity: 0 })
            .set(".tp-rig-eyes-open", { opacity: 1 });
        };
        gsap.delayedCall(1.8, blink);
      });

      return () => mm.revert();
    },
    { scope: scopeRef }
  );

  return (
    <div
      ref={scopeRef}
      className={className}
      style={{ position: "relative", aspectRatio: "960 / 1140", width: "100%" }}
    >
      {manifest.layers.map((layer) => (
        <img
          key={layer.name}
          src={BASE + layer.webp}
          alt=""
          className={`tp-rig-${layer.name}`}
          style={{
            position: "absolute",
            left: `${layer.leftPct}%`,
            top: `${layer.topPct}%`,
            width: `${layer.widthPct}%`,
            height: `${layer.heightPct}%`,
            zIndex: layer.zIndex,
            transformOrigin: layer.transformOrigin,
            opacity: layer.name === "eyes-closed" ? 0 : 1,
            pointerEvents: "none",
          }}
        />
      ))}
    </div>
  );
}
```
