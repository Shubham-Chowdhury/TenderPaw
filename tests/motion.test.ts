import { describe, it, expect } from "vitest";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import {
  MOTION_DURATIONS,
  MOTION_EASE,
  MOTION_CSS_EASE,
  MOTION_DISTANCES,
  MOTION_STAGGER,
  MOTION_QUERIES,
  SCROLL_TRIGGER_DEFAULTS,
  COMPOSITOR_SAFE_PROPERTIES,
  DISALLOWED_LAYOUT_PROPERTIES,
} from "../lib/motion/tokens";

describe("TenderPaws motion foundation", () => {
  it("loads gsap, ScrollTrigger, and @gsap/react cleanly", () => {
    expect(typeof gsap.to).toBe("function");
    expect(typeof gsap.matchMedia).toBe("function");
    expect(typeof ScrollTrigger).toBe("function");
    expect(typeof ScrollTrigger.batch).toBe("function");
    expect(typeof useGSAP).toBe("function");
  });

  it("defines complete motion token groups and media queries", () => {
    expect(MOTION_DURATIONS.instant).toBe(0);
    expect(MOTION_DURATIONS.editorial).toBeGreaterThan(MOTION_DURATIONS.fast);
    expect(MOTION_EASE.smoothOut).toBeTruthy();
    expect(MOTION_CSS_EASE.editorial).toContain("cubic-bezier");
    expect(MOTION_DISTANCES.sm).toBeGreaterThan(0);
    expect(MOTION_STAGGER.cards).toBeGreaterThan(0);
    expect(SCROLL_TRIGGER_DEFAULTS.once).toBe(true);
    expect(MOTION_QUERIES.reduce).toBe("(prefers-reduced-motion: reduce)");
    expect(MOTION_QUERIES.allow).toBe("(prefers-reduced-motion: no-preference)");
    expect(MOTION_QUERIES.hoverCapable).toContain("hover: hover");
  });

  it("keeps compositor allowlist disjoint from layout-shifting properties", () => {
    const disallowed = new Set<string>(DISALLOWED_LAYOUT_PROPERTIES);
    for (const prop of COMPOSITOR_SAFE_PROPERTIES) {
      expect(disallowed.has(prop)).toBe(false);
    }
  });
});
