"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

let registered = false;

/**
 * Registers GSAP plugins once on the client and configures safe mobile defaults.
 * Safe to invoke multiple times across modules and React 19 Strict Mode remounts.
 */
export function ensureGsapRegistered(): void {
  if (registered) return;
  if (typeof window === "undefined") {
    gsap.registerPlugin(useGSAP);
    registered = true;
    return;
  }
  gsap.registerPlugin(useGSAP, ScrollTrigger);
  gsap.config({ nullTargetWarn: false });
  ScrollTrigger.config({ ignoreMobileResize: true });
  registered = true;
}

ensureGsapRegistered();

export { gsap, ScrollTrigger, useGSAP };
