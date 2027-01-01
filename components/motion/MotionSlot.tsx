"use client";

import { useRef, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { useGSAP } from "@/lib/motion/gsap";
import {
  createEntranceAnimation,
  createImageReveal,
  createPageTransition,
  createScrollReveal,
  createStaggerCards,
  createTextReveal,
} from "@/lib/motion/presets";
import { runResponsiveMotion } from "@/lib/motion/reduced-motion";
import type { MotionPresetName } from "@/lib/motion/tokens";

export type MotionSlotProps = {
  children: ReactNode;
  preset?: Exclude<MotionPresetName, "hover">;
  /** Optional descendant selector for staggered card/text targets inside the slot. */
  targetSelector?: string;
  /** Optional image descendant selector when using `image-reveal`. */
  imageSelector?: string;
  className?: string;
  /** Disable animation explicitly (renders children statically at rest). */
  disabled?: boolean;
  delay?: number;
  duration?: number;
  as?: "div" | "section" | "article" | "header" | "footer" | "aside";
};

/**
 * Reusable, opt-in GSAP boundary component for Next.js 16 App Router.
 *
 * - Scopes all selectors and ScrollTriggers inside the slot ref.
 * - Automatically reverts every animation on route change or unmount.
 * - Honors prefers-reduced-motion: reduce via gsap.matchMedia().
 * - Keeps SSR markup visible at rest with zero extra motion until opted in.
 */
export function MotionSlot({
  children,
  preset = "scroll-reveal",
  targetSelector,
  imageSelector,
  className,
  disabled = false,
  delay = 0,
  duration,
  as: Tag = "div",
}: MotionSlotProps) {
  const scopeRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  useGSAP(
    () => {
      const root = scopeRef.current;
      if (!root || disabled) return;

      const mm = runResponsiveMotion(root, ({ reduceMotion }) => {
        const targets = targetSelector
          ? root.querySelectorAll(targetSelector)
          : root;

        switch (preset) {
          case "entrance":
            createEntranceAnimation(targets, { delay, duration, reducedMotion: reduceMotion });
            break;
          case "scroll-reveal":
            createScrollReveal(targets, {
              trigger: root,
              delay,
              duration,
              reducedMotion: reduceMotion,
            });
            break;
          case "stagger-cards":
            createStaggerCards(
              targetSelector ? targetSelector : root.children,
              {
                trigger: root,
                delay,
                duration,
                reducedMotion: reduceMotion,
              }
            );
            break;
          case "image-reveal": {
            const img = imageSelector
              ? root.querySelector(imageSelector)
              : root.querySelector("img");
            createImageReveal(root, img ?? undefined, {
              trigger: root,
              delay,
              duration,
              reducedMotion: reduceMotion,
            });
            break;
          }
          case "text-reveal":
            createTextReveal(targets, {
              trigger: root,
              delay,
              duration,
              reducedMotion: reduceMotion,
            });
            break;
          case "page-transition":
            createPageTransition(targets, {
              delay,
              duration,
              reducedMotion: reduceMotion,
            });
            break;
        }
      });

      return () => {
        mm.revert();
      };
    },
    { scope: scopeRef, dependencies: [pathname, preset, disabled, targetSelector, imageSelector, delay, duration], revertOnUpdate: true }
  );

  return (
    <Tag ref={scopeRef} className={className} data-motion-slot={preset}>
      {children}
    </Tag>
  );
}
