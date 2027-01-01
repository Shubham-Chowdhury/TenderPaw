"use client";

import { useEffect, useRef, useState } from "react";
import { CalendarCheck, PawPrint, ShoppingBag } from "lucide-react";

export interface TenderPawsGlassNavProps {
  labels?: [string, string, string];
  activeIndex?: number;
  defaultIndex?: number;
  onChange?: (index: number) => void;
  className?: string;
  ariaLabel?: string;
}

const ICONS = [ShoppingBag, CalendarCheck, PawPrint] as const;

export function TenderPawsGlassNav({
  labels = ["Shop", "Book", "Adopt"],
  activeIndex,
  defaultIndex = 1,
  onChange,
  className = "",
  ariaLabel = "TenderPaws quick navigation",
}: TenderPawsGlassNavProps) {
  const clamp = (n: number) => Math.max(0, Math.min(2, n));
  const [uncontrolled, setUncontrolled] = useState(clamp(defaultIndex));
  const isControlled = activeIndex !== undefined;
  const active = clamp(isControlled ? activeIndex : uncontrolled);

  const pillRef = useRef<HTMLDivElement>(null);
  const lensRef = useRef<HTMLDivElement>(null);
  const posRef = useRef(active);
  const rafRef = useRef(0);

  const select = (index: number) => {
    const next = clamp(index);
    if (!isControlled) setUncontrolled(next);
    onChange?.(next);
  };

  useEffect(() => {
    const lens = lensRef.current;
    const pill = pillRef.current;
    if (!lens || !pill) return;

    const reduce =
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const from = posRef.current;
    const to = active;

    const applyPosition = (slot: number) => {
      const w = pill.clientWidth;
      if (!w) return;
      const orbSize = 88;
      const slotWidth = (w - 16) / 3;
      const center = 8 + slot * slotWidth + slotWidth / 2;
      const x = center - orbSize / 2;
      lens.style.width = `${orbSize}px`;
      lens.style.height = `${orbSize}px`;
      lens.style.transform = `translate3d(${x}px, 0, 0)`;
    };

    cancelAnimationFrame(rafRef.current);
    if (reduce || from === to) {
      posRef.current = to;
      applyPosition(to);
    } else {
      // Damped spring matching @floodesign feel (~14% overshoot)
      const z = 0.53;
      const wn = 11.1;
      const wd = wn * Math.sqrt(1 - z * z);
      const k = z / Math.sqrt(1 - z * z);
      const spring = (t: number) =>
        t <= 0
          ? 0
          : 1 -
            Math.exp(-z * wn * t) * (Math.cos(wd * t) + k * Math.sin(wd * t));

      const t0 = performance.now();
      const tick = (now: number) => {
        const t = (now - t0) / 1000;
        const p = t > 1.2 ? 1 : spring(t);
        posRef.current = from + (to - from) * p;
        applyPosition(posRef.current);
        if (t <= 1.2) {
          rafRef.current = requestAnimationFrame(tick);
        } else {
          posRef.current = to;
          applyPosition(to);
        }
      };
      rafRef.current = requestAnimationFrame(tick);
    }

    const observer =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => applyPosition(posRef.current))
        : null;
    observer?.observe(pill);

    return () => {
      cancelAnimationFrame(rafRef.current);
      observer?.disconnect();
    };
  }, [active]);

  return (
    <nav
      aria-label={ariaLabel}
      className={`tp-glass-nav${className ? ` ${className}` : ""}`}
    >
      <div ref={pillRef} className="tp-glass-pill">
        <div ref={lensRef} className="tp-glass-lens" aria-hidden="true" />
        {labels.map((label, idx) => {
          const Icon = ICONS[idx];
          const isActive = active === idx;
          return (
            <button
              key={label}
              type="button"
              data-glass-tab={idx}
              onClick={() => select(idx)}
              aria-current={isActive ? "page" : undefined}
              className={`tp-glass-tab${isActive ? " is-active" : ""}`}
            >
              <Icon
                className="tp-glass-icon"
                size={21}
                strokeWidth={isActive ? 2.25 : 1.75}
                aria-hidden="true"
              />
              <span className="tp-glass-label">{label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}

export default TenderPawsGlassNav;
