"use client";

import { useEffect, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { ensureGsapRegistered, ScrollTrigger } from "@/lib/motion/gsap";

/**
 * Global client lifecycle coordinator for TenderPaws motion.
 *
 * Renders children with zero extra DOM wrapper so SSR layout is untouched.
 * Refreshes ScrollTrigger after App Router route changes and font settlement
 * so scroll positions stay accurate without stale triggers.
 */
export function MotionProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  useEffect(() => {
    ensureGsapRegistered();
    let cancelled = false;
    let rafId = 0;

    const refresh = () => {
      if (cancelled) return;
      rafId = window.requestAnimationFrame(() => {
        if (!cancelled) ScrollTrigger.refresh();
      });
    };

    if (typeof document !== "undefined" && document.fonts?.ready) {
      document.fonts.ready.then(refresh).catch(refresh);
    } else {
      refresh();
    }

    return () => {
      cancelled = true;
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [pathname]);

  return <>{children}</>;
}
