"use client";

import { gsap } from "./gsap";
import { runResponsiveMotion } from "./reduced-motion";
import { MOTION_EASE, MOTION_QUERIES } from "./tokens";

/**
 * Initializes the single upright 3D meadow grass strip + flanking blades/wildflowers
 * with a lively, organic wind-wiggle choreography. Disables all motion automatically
 * when `prefers-reduced-motion: reduce` is active and cleans up on unmount.
 */
export function initGrassAnimations(
  scope: Element | null
): gsap.MatchMedia | null {
  if (!scope) return null;

  return runResponsiveMotion(scope, ({ reduceMotion }) => {
    const layers = gsap.utils.toArray<HTMLElement>(
      scope.querySelectorAll(".tp-grass-layer")
    );
    const blades = gsap.utils.toArray<Element>(
      scope.querySelectorAll(".tp-grass-blade")
    );
    const flowers = gsap.utils.toArray<Element>(
      scope.querySelectorAll(".tp-grass-flower")
    );

    if (reduceMotion) {
      layers.forEach((layer) => {
        gsap.set(layer, {
          rotation: 0,
          skewX: 0,
          x: 0,
          scaleX: 1,
          scaleY: 1,
          opacity: 0.98,
          transformOrigin: "50% 100%",
        });
      });
      gsap.set([...blades, ...flowers], {
        rotation: 0,
        skewX: 0,
        y: 0,
        transformOrigin: "50% 100%",
      });
      return;
    }

    // 1. Single upright 3D grass strip: soft entrance + lively multi-harmonic wiggle
    layers.forEach((layer, i) => {
      gsap.set(layer, {
        rotation: 0,
        scaleX: 1,
        scaleY: 1,
        skewX: 0,
        x: 0,
        transformOrigin: "50% 100%",
      });

      // Soft rise-in on mount
      gsap.from(layer, {
        yPercent: 14,
        opacity: 0,
        duration: 0.75,
        delay: i * 0.08,
        ease: MOTION_EASE.smoothOut,
        clearProps: "opacity",
      });

      // Continuous multi-harmonic organic meadow wiggle
      const wiggleTl = gsap.timeline({
        repeat: -1,
        delay: i * 0.25,
        defaults: { transformOrigin: "50% 100%", ease: "sine.inOut" },
      });

      wiggleTl
        .to(layer, {
          skewX: 4.8,
          rotation: 0.9,
          x: 5,
          scaleY: 1.028,
          duration: 1.55,
        })
        .to(layer, {
          skewX: -4.2,
          rotation: -0.8,
          x: -4,
          scaleY: 0.988,
          duration: 1.75,
        })
        .to(layer, {
          skewX: 3.4,
          rotation: 0.65,
          x: 3.5,
          scaleY: 1.022,
          duration: 1.1,
        })
        .to(layer, {
          skewX: -2.6,
          rotation: -0.5,
          x: -2.5,
          scaleY: 0.996,
          duration: 1.25,
        });
    });

    // 2. Flanking SVG grass blades: lively staggered organic wiggle
    blades.forEach((blade, i) => {
      const dir = i % 2 === 0 ? 1 : -1;
      const angle = gsap.utils.random(7, 11) * dir;
      const skew = gsap.utils.random(2.5, 4) * dir;
      gsap.fromTo(
        blade,
        { rotation: -angle * 0.65, skewX: -skew * 0.5 },
        {
          rotation: angle,
          skewX: skew,
          transformOrigin: "50% 100%",
          duration: gsap.utils.random(1.4, 2.3),
          delay: (i % 6) * 0.16,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        }
      );
    });

    // 3. Tiny wildflowers: gentle synchronized head bob
    flowers.forEach((flower, i) => {
      const angle = gsap.utils.random(5, 8) * (i % 2 === 0 ? 1 : -1);
      gsap.fromTo(
        flower,
        { rotation: -angle * 0.7, y: 0 },
        {
          rotation: angle,
          y: -2.5,
          transformOrigin: "50% 100%",
          duration: gsap.utils.random(1.6, 2.4),
          delay: i * 0.22,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        }
      );
    });
  });
}

/**
 * Triggers a snappy passing wind gust when the user taps/clicks the mascot stage.
 * Targets inner `.tp-grass-gust` wrappers (plus flanking `.tp-grass-blade`) so it
 * composes cleanly without disrupting the continuous wiggle loop on `.tp-grass-layer`.
 */
export function triggerGrassGust(
  scope: Element | Document | null = document,
  direction = 1
): gsap.core.Timeline | null {
  if (!scope) return null;
  if (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia(MOTION_QUERIES.reduce).matches
  ) {
    return null;
  }

  const targets = scope.querySelectorAll(".tp-grass-gust, .tp-grass-blade");
  if (!targets.length) return null;

  gsap.killTweensOf(targets);

  return gsap
    .timeline()
    .to(targets, {
      skewX: 9 * direction,
      transformOrigin: "50% 100%",
      duration: 0.35,
      stagger: 0.025,
      ease: "power2.out",
    })
    .to(targets, {
      skewX: 0,
      transformOrigin: "50% 100%",
      duration: 0.95,
      stagger: 0.025,
      ease: "elastic.out(1, 0.4)",
    });
}
