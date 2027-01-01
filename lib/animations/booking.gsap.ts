import { gsap } from "@/lib/motion/gsap";

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * 1. Page entrance stagger for the 4 booking sections + sticky bottom CTA.
 * Caller must call `ctx.revert()` on unmount.
 */
export function initBookingEntrance(scope: HTMLElement): gsap.Context {
  return gsap.context(() => {
    if (prefersReducedMotion()) return;

    const sections = scope.querySelectorAll<HTMLElement>("[data-book-section]");
    const stickyCta = scope.querySelector<HTMLElement>("[data-book-sticky-cta]");

    const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
    if (sections.length) {
      tl.from(sections, {
        y: 18,
        opacity: 0,
        duration: 0.55,
        stagger: 0.08,
        clearProps: "transform,opacity",
      });
    }
    if (stickyCta) {
      tl.from(
        stickyCta,
        {
          y: 24,
          opacity: 0,
          duration: 0.45,
          clearProps: "transform,opacity",
        },
        sections.length ? "-=0.25" : 0
      );
    }
  }, scope);
}

/**
 * 2a. Quick spring press feedback on cards, chips, dates, and time slots.
 */
export function animateTapPop(el: HTMLElement | null): void {
  if (!el || prefersReducedMotion()) return;
  gsap.fromTo(
    el,
    { scale: 0.95 },
    {
      scale: 1,
      duration: 0.28,
      ease: "back.out(1.8)",
      overwrite: "auto",
      clearProps: "transform",
    }
  );
}

/**
 * 2b. Playful mini bounce on the selected Dog / Cat mascot avatar.
 */
export function animateAvatarBounce(el: HTMLElement | null): void {
  if (!el || prefersReducedMotion()) return;
  gsap.fromTo(
    el,
    { y: -4, rotation: -3 },
    {
      y: 0,
      rotation: 0,
      duration: 0.34,
      ease: "back.out(2)",
      overwrite: "auto",
      clearProps: "transform",
    }
  );
}

/**
 * 3. Subtle cross-stagger when switching dates refreshes time slots.
 */
export function animateTimeSlotRefresh(container: HTMLElement | null): void {
  if (!container || prefersReducedMotion()) return;
  const slots = container.querySelectorAll<HTMLElement>("[data-time-slot]");
  if (!slots.length) return;
  gsap.fromTo(
    slots,
    { y: 6, opacity: 0.4 },
    {
      y: 0,
      opacity: 1,
      stagger: 0.03,
      duration: 0.25,
      ease: "power2.out",
      overwrite: "auto",
      clearProps: "transform,opacity",
    }
  );
}

/**
 * 4a. Smooth slide-up for the Quick Confirmation Bottom Sheet.
 */
export function animateSheetOpen(
  backdrop: HTMLElement | null,
  sheet: HTMLElement | null
): gsap.core.Timeline | null {
  if (!backdrop || !sheet) return null;

  if (prefersReducedMotion()) {
    gsap.set(backdrop, { opacity: 1 });
    gsap.set(sheet, { yPercent: 0 });
    return null;
  }

  const items = sheet.querySelectorAll<HTMLElement>("[data-sheet-stagger]");
  const tl = gsap.timeline();
  tl.fromTo(
    backdrop,
    { opacity: 0 },
    { opacity: 1, duration: 0.25, ease: "power2.out" }
  ).fromTo(
    sheet,
    { yPercent: 100 },
    { yPercent: 0, duration: 0.48, ease: "power4.out", clearProps: "transform" },
    0
  );

  if (items.length) {
    tl.fromTo(
      items,
      { y: 12, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.34,
        stagger: 0.05,
        ease: "power3.out",
        clearProps: "transform,opacity",
      },
      "-=0.25"
    );
  }

  return tl;
}

/**
 * 4b. Smooth slide-down close for the Quick Confirmation Bottom Sheet.
 */
export function animateSheetClose(
  backdrop: HTMLElement | null,
  sheet: HTMLElement | null,
  onComplete: () => void
): void {
  if (!backdrop || !sheet || prefersReducedMotion()) {
    onComplete();
    return;
  }

  const tl = gsap.timeline({ onComplete });
  tl.to(sheet, {
    yPercent: 100,
    duration: 0.28,
    ease: "power3.in",
  }).to(
    backdrop,
    {
      opacity: 0,
      duration: 0.22,
      ease: "power2.in",
    },
    0.04
  );
}

/**
 * 5. Celebratory pop-in for the booking confirmed checkmark badge and items.
 */
export function animateBookingSuccess(scope: HTMLElement | null): void {
  if (!scope || prefersReducedMotion()) return;
  const badge = scope.querySelector<HTMLElement>("[data-success-badge]");
  const items = scope.querySelectorAll<HTMLElement>("[data-success-item]");

  const tl = gsap.timeline();
  if (badge) {
    tl.fromTo(
      badge,
      { scale: 0.6, opacity: 0 },
      {
        scale: 1,
        opacity: 1,
        duration: 0.5,
        ease: "back.out(1.9)",
        clearProps: "transform,opacity",
      }
    );
  }
  if (items.length) {
    tl.fromTo(
      items,
      { y: 10, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        stagger: 0.06,
        duration: 0.35,
        ease: "power3.out",
        clearProps: "transform,opacity",
      },
      badge ? "-=0.26" : 0
    );
  }
}
