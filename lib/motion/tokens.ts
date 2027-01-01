/**
 * Pure TenderPaws motion tokens (safe in Server Components, Client Components, and Vitest).
 *
 * These are neutral, calm sanctuary defaults ready to be calibrated once
 * visual and motion references are supplied. Do not attach assumed animations
 * to pages until references are approved.
 */

export const MOTION_DURATIONS = {
  instant: 0,
  micro: 0.16,
  fast: 0.28,
  base: 0.48,
  slow: 0.72,
  editorial: 0.95,
} as const;

export const MOTION_EASE = {
  /** Default smooth deceleration for entrances and reveals. */
  smoothOut: "power3.out",
  /** Calm editorial settle for hero/image/text choreography. */
  editorial: "power4.out",
  /** Crisp response for interactive feedback. */
  snappy: "power2.out",
  /** Balanced ease for reversible transitions. */
  inOut: "power2.inOut",
} as const;

export const MOTION_CSS_EASE = {
  smoothOut: "cubic-bezier(0.22, 1, 0.36, 1)",
  editorial: "cubic-bezier(0.16, 1, 0.3, 1)",
  snappy: "cubic-bezier(0.25, 1, 0.5, 1)",
  inOut: "cubic-bezier(0.45, 0, 0.55, 1)",
} as const;

export const MOTION_DISTANCES = {
  sm: 12,
  md: 24,
  lg: 40,
} as const;

export const MOTION_STAGGER = {
  tight: 0.04,
  cards: 0.08,
  text: 0.06,
} as const;

export const SCROLL_TRIGGER_DEFAULTS = {
  start: "top 85%",
  end: "bottom 20%",
  once: true,
  fastScrollEnd: true,
} as const;

export const MOTION_QUERIES = {
  reduce: "(prefers-reduced-motion: reduce)",
  allow: "(prefers-reduced-motion: no-preference)",
  desktop: "(min-width: 1024px)",
  tablet: "(min-width: 640px) and (max-width: 1023px)",
  mobile: "(max-width: 639px)",
  hoverCapable: "(hover: hover) and (pointer: fine)",
} as const;

/** GPU compositor-friendly properties allowed in TenderPaws motion presets. */
export const COMPOSITOR_SAFE_PROPERTIES = [
  "opacity",
  "autoAlpha",
  "x",
  "y",
  "xPercent",
  "yPercent",
  "scale",
  "scaleX",
  "scaleY",
  "rotation",
  "clipPath",
] as const;

/** Layout-triggering properties intentionally avoided to prevent jank and CLS. */
export const DISALLOWED_LAYOUT_PROPERTIES = [
  "top",
  "left",
  "right",
  "bottom",
  "width",
  "height",
  "margin",
  "marginTop",
  "marginBottom",
  "marginLeft",
  "marginRight",
  "padding",
  "paddingTop",
  "paddingBottom",
  "paddingLeft",
  "paddingRight",
] as const;

export type MotionPresetName =
  | "entrance"
  | "scroll-reveal"
  | "stagger-cards"
  | "image-reveal"
  | "text-reveal"
  | "page-transition"
  | "hover";
