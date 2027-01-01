"use client";

import { gsap, ScrollTrigger } from "./gsap";
import {
  MOTION_DISTANCES,
  MOTION_DURATIONS,
  MOTION_EASE,
  MOTION_QUERIES,
  MOTION_STAGGER,
  SCROLL_TRIGGER_DEFAULTS,
} from "./tokens";

export type BaseMotionOptions = {
  duration?: number;
  delay?: number;
  ease?: string;
  reducedMotion?: boolean;
};

export type EntranceOptions = BaseMotionOptions & {
  y?: number;
  x?: number;
  scale?: number;
  stagger?: number;
};

export type ScrollRevealOptions = EntranceOptions & {
  trigger?: gsap.DOMTarget;
  start?: string;
  end?: string;
  once?: boolean;
  scrub?: boolean | number;
};

export type StaggerCardsOptions = ScrollRevealOptions & {
  useBatch?: boolean;
  batchMax?: number;
};

export type ImageRevealOptions = BaseMotionOptions & {
  trigger?: gsap.DOMTarget;
  start?: string;
  once?: boolean;
  direction?: "up" | "down" | "left" | "right";
  scaleFrom?: number;
};

export type TextRevealOptions = BaseMotionOptions & {
  trigger?: gsap.DOMTarget;
  start?: string;
  once?: boolean;
  yPercent?: number;
  stagger?: number;
};

export type PageTransitionOptions = BaseMotionOptions & {
  y?: number;
};

export type HoverInteractionOptions = BaseMotionOptions & {
  y?: number;
  scale?: number;
};

const CLIP_START_BY_DIRECTION = {
  up: "inset(100% 0% 0% 0%)",
  down: "inset(0% 0% 100% 0%)",
  left: "inset(0% 100% 0% 0%)",
  right: "inset(0% 0% 0% 100%)",
} as const;

const CLIP_VISIBLE = "inset(0% 0% 0% 0%)";

function setFinalVisible(targets: gsap.TweenTarget): void {
  gsap.set(targets, {
    opacity: 1,
    x: 0,
    y: 0,
    yPercent: 0,
    scale: 1,
    clearProps: "transform,clipPath,willChange",
  });
}

/**
 * 1. Above-the-fold or mount entrance animation (compositor-safe transform + opacity).
 * Short-circuits cleanly to final visible state under reduced motion.
 */
export function createEntranceAnimation(
  targets: gsap.TweenTarget,
  options: EntranceOptions = {}
): gsap.core.Tween | null {
  if (options.reducedMotion) {
    setFinalVisible(targets);
    return null;
  }
  const {
    duration = MOTION_DURATIONS.base,
    delay = 0,
    ease = MOTION_EASE.smoothOut,
    y = MOTION_DISTANCES.sm,
    x = 0,
    scale = 1,
    stagger = 0,
  } = options;

  return gsap.fromTo(
    targets,
    { opacity: 0, y, x, scale },
    {
      opacity: 1,
      y: 0,
      x: 0,
      scale: 1,
      duration,
      delay,
      ease,
      stagger,
      clearProps: "transform,willChange",
    }
  );
}

/**
 * 2. ScrollTrigger-driven section reveal (defaults to once: true to avoid replay fatigue).
 */
export function createScrollReveal(
  targets: gsap.TweenTarget,
  options: ScrollRevealOptions = {}
): gsap.core.Tween | null {
  if (options.reducedMotion) {
    setFinalVisible(targets);
    return null;
  }
  const {
    trigger,
    start = SCROLL_TRIGGER_DEFAULTS.start,
    end = SCROLL_TRIGGER_DEFAULTS.end,
    once = SCROLL_TRIGGER_DEFAULTS.once,
    scrub = false,
    duration = MOTION_DURATIONS.base,
    delay = 0,
    ease = MOTION_EASE.smoothOut,
    y = MOTION_DISTANCES.md,
    x = 0,
    scale = 1,
    stagger = 0,
  } = options;

  const resolvedTrigger =
    trigger ?? (typeof targets === "string" ? targets : undefined);

  return gsap.fromTo(
    targets,
    { opacity: 0, y, x, scale },
    {
      opacity: 1,
      y: 0,
      x: 0,
      scale: 1,
      duration,
      delay,
      ease,
      stagger,
      clearProps: "transform,willChange",
      scrollTrigger: resolvedTrigger
        ? {
            trigger: resolvedTrigger,
            start,
            end,
            once,
            scrub,
            fastScrollEnd: SCROLL_TRIGGER_DEFAULTS.fastScrollEnd,
          }
        : undefined,
    }
  );
}

/**
 * 3. Staggered card grid/list reveal supporting ScrollTrigger.batch() for long lists.
 */
export function createStaggerCards(
  targets: gsap.DOMTarget,
  options: StaggerCardsOptions = {}
): gsap.core.Tween | ScrollTrigger[] | null {
  if (options.reducedMotion) {
    setFinalVisible(targets);
    return null;
  }
  const {
    useBatch = true,
    batchMax = 4,
    start = SCROLL_TRIGGER_DEFAULTS.start,
    once = SCROLL_TRIGGER_DEFAULTS.once,
    duration = MOTION_DURATIONS.base,
    delay = 0,
    ease = MOTION_EASE.smoothOut,
    y = MOTION_DISTANCES.md,
    stagger = MOTION_STAGGER.cards,
    trigger,
  } = options;

  if (!useBatch) {
    return createScrollReveal(targets, {
      trigger: trigger ?? targets,
      start,
      once,
      duration,
      delay,
      ease,
      y,
      stagger,
    });
  }

  gsap.set(targets, { opacity: 0, y });
  return ScrollTrigger.batch(targets, {
    start,
    once,
    batchMax,
    onEnter: (batch) => {
      gsap.to(batch, {
        opacity: 1,
        y: 0,
        duration,
        delay,
        ease,
        stagger,
        clearProps: "transform,willChange",
      });
    },
  });
}

/**
 * 4. Compositor-safe image frame reveal (clip-path + subtle inner scale settle).
 * Preserves aspect ratio containers so CLS remains 0.
 */
export function createImageReveal(
  container: gsap.DOMTarget,
  image?: gsap.DOMTarget,
  options: ImageRevealOptions = {}
): gsap.core.Timeline | null {
  if (options.reducedMotion) {
    gsap.set(container, { clipPath: CLIP_VISIBLE, opacity: 1, clearProps: "clipPath,willChange" });
    if (image) gsap.set(image, { scale: 1, clearProps: "transform,willChange" });
    return null;
  }
  const {
    trigger = container,
    start = SCROLL_TRIGGER_DEFAULTS.start,
    once = SCROLL_TRIGGER_DEFAULTS.once,
    direction = "up",
    scaleFrom = 1.06,
    duration = MOTION_DURATIONS.editorial,
    delay = 0,
    ease = MOTION_EASE.editorial,
  } = options;

  const tl = gsap.timeline({
    delay,
    scrollTrigger: {
      trigger,
      start,
      once,
      fastScrollEnd: SCROLL_TRIGGER_DEFAULTS.fastScrollEnd,
    },
  });

  tl.fromTo(
    container,
    { clipPath: CLIP_START_BY_DIRECTION[direction], opacity: 1 },
    {
      clipPath: CLIP_VISIBLE,
      duration,
      ease,
      clearProps: "clipPath,willChange",
    }
  );

  if (image) {
    tl.fromTo(
      image,
      { scale: scaleFrom },
      {
        scale: 1,
        duration: duration * 1.1,
        ease,
        clearProps: "transform,willChange",
      },
      0
    );
  }

  return tl;
}

/**
 * 5. Masked text reveal (use inside `.motion-mask` containers; avoids layout shifts).
 * Compatible with future SplitText or pre-wrapped line/heading spans.
 */
export function createTextReveal(
  targets: gsap.TweenTarget,
  options: TextRevealOptions = {}
): gsap.core.Tween | null {
  if (options.reducedMotion) {
    setFinalVisible(targets);
    return null;
  }
  const {
    trigger,
    start = SCROLL_TRIGGER_DEFAULTS.start,
    once = SCROLL_TRIGGER_DEFAULTS.once,
    yPercent = 100,
    stagger = MOTION_STAGGER.text,
    duration = MOTION_DURATIONS.slow,
    delay = 0,
    ease = MOTION_EASE.editorial,
  } = options;

  const scrollTrigger = trigger
    ? {
        trigger,
        start,
        once,
        fastScrollEnd: SCROLL_TRIGGER_DEFAULTS.fastScrollEnd,
      }
    : undefined;

  return gsap.fromTo(
    targets,
    { opacity: 0, yPercent },
    {
      opacity: 1,
      yPercent: 0,
      duration,
      delay,
      ease,
      stagger,
      clearProps: "transform,willChange",
      scrollTrigger,
    }
  );
}

/**
 * 6. Lightweight route-entry transition for Next.js App Router views.
 * For simple state swaps, prefer native CSS View Transitions.
 */
export function createPageTransition(
  target: gsap.TweenTarget,
  options: PageTransitionOptions = {}
): gsap.core.Tween | null {
  if (options.reducedMotion) {
    setFinalVisible(target);
    return null;
  }
  const {
    y = MOTION_DISTANCES.sm,
    duration = MOTION_DURATIONS.fast,
    delay = 0,
    ease = MOTION_EASE.smoothOut,
  } = options;

  return gsap.fromTo(
    target,
    { opacity: 0, y },
    {
      opacity: 1,
      y: 0,
      duration,
      delay,
      ease,
      clearProps: "transform,willChange",
    }
  );
}

/**
 * 7. Hover-capable pointer interaction helper (returns cleanup function).
 * Prefer CSS `.motion-lift` / `.motion-media-scale` for simple hover states.
 */
export function createHoverInteraction(
  element: HTMLElement | null,
  options: HoverInteractionOptions = {}
): () => void {
  if (
    !element ||
    options.reducedMotion ||
    typeof window === "undefined" ||
    !window.matchMedia(MOTION_QUERIES.hoverCapable).matches
  ) {
    return () => {};
  }

  const {
    y = -4,
    scale = 1.015,
    duration = MOTION_DURATIONS.micro,
    ease = MOTION_EASE.snappy,
  } = options;

  const onEnter = () => {
    gsap.to(element, { y, scale, duration, ease, overwrite: "auto" });
  };
  const onLeave = () => {
    gsap.to(element, {
      y: 0,
      scale: 1,
      duration,
      ease,
      overwrite: "auto",
      clearProps: "transform",
    });
  };

  element.addEventListener("pointerenter", onEnter);
  element.addEventListener("pointerleave", onLeave);

  return () => {
    element.removeEventListener("pointerenter", onEnter);
    element.removeEventListener("pointerleave", onLeave);
    gsap.killTweensOf(element);
  };
}
