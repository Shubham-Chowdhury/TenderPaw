"use client";

import { useSyncExternalStore } from "react";
import { gsap } from "./gsap";
import { MOTION_QUERIES } from "./tokens";

function subscribeReducedMotion(onStoreChange: () => void): () => void {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return () => {};
  }
  const mql = window.matchMedia(MOTION_QUERIES.reduce);
  mql.addEventListener("change", onStoreChange);
  return () => mql.removeEventListener("change", onStoreChange);
}

function getReducedMotionSnapshot(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }
  return window.matchMedia(MOTION_QUERIES.reduce).matches;
}

function getServerReducedMotionSnapshot(): boolean {
  return false;
}

/**
 * SSR-safe hook returning whether the user requests reduced motion.
 */
export function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getServerReducedMotionSnapshot
  );
}

export type MotionConditions = {
  reduceMotion: boolean;
  allowMotion: boolean;
  isDesktop: boolean;
  isTablet: boolean;
  isMobile: boolean;
  hoverCapable: boolean;
};

/**
 * Creates a gsap.matchMedia() instance pre-bound to TenderPaws responsive and
 * reduced-motion media queries. Always call `mm.revert()` on teardown (or create
 * inside `useGSAP()` which reverts automatically).
 */
export function createMotionMatchMedia(
  scope?: Element | string | object
): gsap.MatchMedia {
  return gsap.matchMedia(scope);
}

/**
 * Runs a motion callback with TenderPaws's canonical responsive and
 * prefers-reduced-motion conditions. Returns the MatchMedia instance for cleanup.
 */
export function runResponsiveMotion(
  scope: Element | string | object | undefined,
  setup: (conditions: MotionConditions) => void | (() => void)
): gsap.MatchMedia {
  const mm = createMotionMatchMedia(scope);
  mm.add(
    {
      reduceMotion: MOTION_QUERIES.reduce,
      allowMotion: MOTION_QUERIES.allow,
      isDesktop: MOTION_QUERIES.desktop,
      isTablet: MOTION_QUERIES.tablet,
      isMobile: MOTION_QUERIES.mobile,
      hoverCapable: MOTION_QUERIES.hoverCapable,
    },
    (context) => {
      const c = context.conditions ?? {};
      return setup({
        reduceMotion: Boolean(c.reduceMotion),
        allowMotion: Boolean(c.allowMotion),
        isDesktop: Boolean(c.isDesktop),
        isTablet: Boolean(c.isTablet),
        isMobile: Boolean(c.isMobile),
        hoverCapable: Boolean(c.hoverCapable),
      });
    }
  );
  return mm;
}
