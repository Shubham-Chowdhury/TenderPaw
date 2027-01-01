"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { Bone, Fish } from "lucide-react";
import { LogoHideAndSeek } from "@/components/layout/LogoHideAndSeek";
import { gsap, useGSAP } from "@/lib/motion/gsap";
import {
  runResponsiveMotion,
  usePrefersReducedMotion,
} from "@/lib/motion/reduced-motion";

const HEART_OFFSETS = [
  { x: -24, y: -56, rot: -14, color: "#E58B7B", size: 18 },
  { x: 18, y: -74, rot: 12, color: "#E9B85B", size: 14 },
  { x: 34, y: -42, rot: 22, color: "#E58B7B", size: 15 },
];

const BONE_SVG = `<svg width="28" height="20" viewBox="0 0 36 24" fill="none" aria-hidden="true"><path d="M9 9.5h18v5H9z" fill="#E6C282" stroke="#9C7134" stroke-width="1.4"/><circle cx="7.5" cy="7.5" r="4.5" fill="#F0D29A" stroke="#9C7134" stroke-width="1.4"/><circle cx="7.5" cy="16.5" r="4.5" fill="#F0D29A" stroke="#9C7134" stroke-width="1.4"/><circle cx="28.5" cy="7.5" r="4.5" fill="#F0D29A" stroke="#9C7134" stroke-width="1.4"/><circle cx="28.5" cy="16.5" r="4.5" fill="#F0D29A" stroke="#9C7134" stroke-width="1.4"/><rect x="8.5" y="9.8" width="19" height="4.4" fill="#F0D29A"/></svg>`;

const FISH_SVG = `<svg width="30" height="20" viewBox="0 0 36 24" fill="none" aria-hidden="true"><path d="M25 12l8-6v12l-8-6z" fill="#E6927A" stroke="#A6533D" stroke-width="1.35" stroke-linejoin="round"/><ellipse cx="15" cy="12" rx="11.5" ry="7.2" fill="#F3B29E" stroke="#A6533D" stroke-width="1.35"/><path d="M12.5 5.4c2.8 1.5 4.2 3.8 4.2 6.6s-1.4 5.1-4.2 6.6" stroke="#D67A62" stroke-width="1.2" fill="none"/><circle cx="9.2" cy="10.2" r="1.5" fill="#3B241E"/><circle cx="8.7" cy="9.7" r="0.5" fill="#FAF6EE"/></svg>`;

export function HeroSection({
  locale,
}: {
  locale: string;
  hoursText?: string;
}) {
  const heroRef = useRef<HTMLElement>(null);
  const puppyBtnRef = useRef<HTMLButtonElement>(null);
  const kittenBtnRef = useRef<HTMLButtonElement>(null);
  const puppyTreatBtnRef = useRef<HTMLButtonElement>(null);
  const kittenTreatBtnRef = useRef<HTMLButtonElement>(null);
  const fxLayerRef = useRef<HTMLDivElement>(null);
  const feedingPuppyRef = useRef(false);
  const feedingKittenRef = useRef(false);
  const [puppyMsg, setPuppyMsg] = useState("");
  const [kittenMsg, setKittenMsg] = useState("");
  const prefersReducedMotion = usePrefersReducedMotion();

  const as = locale === "as";
  const t = (en: string, assamese: string) => (as ? assamese : en);

  // Spawn 3 tiny floating coral hearts / golden sparkles near a pet
  const spawnBurst = (targetEl: HTMLElement | null, side: "left" | "right") => {
    const hero = heroRef.current;
    const fx = fxLayerRef.current;
    if (!hero || !fx || !targetEl || prefersReducedMotion) return;

    const hr = hero.getBoundingClientRect();
    const tr = targetEl.getBoundingClientRect();
    const cx = tr.left - hr.left + tr.width * (side === "left" ? 0.58 : 0.42);
    const cy = tr.top - hr.top + tr.height * 0.3;

    HEART_OFFSETS.forEach((cfg, idx) => {
      const node = document.createElement("span");
      node.className = idx === 1 ? "clinic-fx-sparkle" : "clinic-fx-heart";
      node.style.left = `${cx}px`;
      node.style.top = `${cy}px`;
      node.style.color = cfg.color;
      node.innerHTML =
        idx === 1
          ? `<svg width="${cfg.size}" height="${cfg.size}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2l2.4 7.2L22 12l-7.6 2.8L12 22l-2.4-7.2L2 12l7.6-2.8L12 2z"/></svg>`
          : `<svg width="${cfg.size}" height="${cfg.size}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 21s-7-4.6-9.5-9C.6 8.3 2.8 4.5 6.8 4.5c2 0 3.7 1.1 5.2 2.9 1.5-1.8 3.2-2.9 5.2-2.9 4 0 6.2 3.8 4.3 7.5-2.5 4.4-9.5 9-9.5 9z"/></svg>`;
      fx.appendChild(node);

      gsap.fromTo(
        node,
        { x: 0, y: 0, scale: 0.2, opacity: 0, rotation: 0 },
        {
          x: side === "left" ? cfg.x + 12 : -cfg.x - 12,
          y: cfg.y,
          scale: 1.05,
          opacity: 1,
          rotation: side === "left" ? cfg.rot : -cfg.rot,
          duration: 0.55,
          delay: idx * 0.06,
          ease: "back.out(1.8)",
          onComplete: () => {
            gsap.to(node, {
              y: cfg.y - 26,
              opacity: 0,
              scale: 0.75,
              duration: 0.35,
              ease: "power2.in",
              onComplete: () => node.remove(),
            });
          },
        }
      );
    });
  };

  // Excited play wiggle on tap/click (targets inner wrapper so idle loop never stops)
  const triggerPlayWiggle = (
    btnEl: HTMLButtonElement | null,
    side: "left" | "right"
  ) => {
    if (!btnEl) return;
    const inner = btnEl.querySelector<HTMLElement>(".clinic-peek-inner");
    const dir = side === "left" ? 1 : -1;

    if (!prefersReducedMotion && inner) {
      gsap.killTweensOf(inner);
      gsap
        .timeline()
        .to(inner, {
          rotation: 6.5 * dir,
          y: -10,
          scaleY: 1.06,
          scaleX: 0.96,
          transformOrigin: side === "left" ? "0% 62%" : "100% 62%",
          duration: 0.14,
          ease: "power2.out",
        })
        .to(inner, {
          rotation: -5 * dir,
          y: -4,
          scaleY: 0.97,
          scaleX: 1.03,
          duration: 0.14,
          ease: "sine.inOut",
        })
        .to(inner, {
          rotation: 4 * dir,
          y: -6,
          scaleY: 1.03,
          scaleX: 0.98,
          duration: 0.13,
          ease: "sine.inOut",
        })
        .to(inner, {
          rotation: 0,
          y: 0,
          scaleX: 1,
          scaleY: 1,
          duration: 0.52,
          ease: "elastic.out(1, 0.4)",
        });
    }

    spawnBurst(btnEl, side);
  };

  // Shared parabolic treat toss for both the puppy (bone -> Yum!) and kitten (fish -> Purr!)
  const tossTreat = (pet: "puppy" | "kitten") => {
    const isPuppy = pet === "puppy";
    const lockRef = isPuppy ? feedingPuppyRef : feedingKittenRef;
    const setMsg = isPuppy ? setPuppyMsg : setKittenMsg;
    const doneLabel = isPuppy ? t("Yum!", "য়াম!") : t("Purr!", "মিউ!");
    const srOnlyMsg = isPuppy
      ? t("Yum! Puppy is happy", "য়াম! পোৱালি সুখী")
      : t("Purr! Kitten is happy", "মিউ! মেকুৰী সুখী");

    if (lockRef.current) return;
    const hero = heroRef.current;
    const fx = fxLayerRef.current;
    const treatBtn = isPuppy
      ? puppyTreatBtnRef.current
      : kittenTreatBtnRef.current;
    const targetBtn = isPuppy ? puppyBtnRef.current : kittenBtnRef.current;

    if (prefersReducedMotion || !hero || !fx || !treatBtn || !targetBtn) {
      setMsg(srOnlyMsg);
      window.setTimeout(() => setMsg(""), 1400);
      return;
    }

    lockRef.current = true;
    const hr = hero.getBoundingClientRect();
    const sr = treatBtn.getBoundingClientRect();
    const tr = targetBtn.getBoundingClientRect();

    const startX = sr.left - hr.left + sr.width / 2 - 14;
    const startY = sr.top - hr.top + sr.height / 2 - 10;
    const endX = tr.left - hr.left + tr.width * (isPuppy ? 0.44 : 0.5) - 14;
    const endY = tr.top - hr.top + tr.height * (isPuppy ? 0.46 : 0.52) - 10;
    const dx = endX - startX;
    const dy = endY - startY;
    const dir = isPuppy ? 1 : -1;

    const treat = document.createElement("span");
    treat.className = isPuppy ? "clinic-treat-bone" : "clinic-treat-fish";
    treat.style.left = `${startX}px`;
    treat.style.top = `${startY}px`;
    treat.innerHTML = isPuppy ? BONE_SVG : FISH_SVG;
    fx.appendChild(treat);

    const inner = targetBtn.querySelector<HTMLElement>(".clinic-peek-inner");

    gsap.to(treat, {
      x: dx,
      rotation: isPuppy ? 260 : -240,
      scale: 0.72,
      duration: 0.56,
      ease: "power1.inOut",
    });

    gsap
      .timeline({
        onComplete: () => {
          treat.remove();
          setMsg(doneLabel);
          window.setTimeout(() => setMsg(""), 1400);

          if (inner) {
            gsap.killTweensOf(inner);
            gsap
              .timeline({
                onComplete: () => {
                  lockRef.current = false;
                },
              })
              .to(inner, {
                scaleY: 0.92,
                scaleX: 1.07,
                y: 4,
                rotation: 3.5 * dir,
                transformOrigin: isPuppy ? "0% 62%" : "100% 62%",
                duration: 0.1,
                ease: "power2.in",
              })
              .to(inner, {
                scaleY: 1.08,
                scaleX: 0.95,
                y: -11,
                rotation: -4 * dir,
                duration: 0.13,
                ease: "power2.out",
              })
              .to(inner, {
                scaleY: 0.94,
                scaleX: 1.05,
                y: 2,
                rotation: 4.5 * dir,
                duration: 0.11,
                ease: "power2.inOut",
              })
              .to(inner, {
                scaleY: 1.05,
                scaleX: 0.97,
                y: -6,
                rotation: -2.5 * dir,
                duration: 0.12,
                ease: "power2.out",
              })
              .to(inner, {
                scaleX: 1,
                scaleY: 1,
                y: 0,
                rotation: 0,
                duration: 0.48,
                ease: "elastic.out(1, 0.4)",
              });
          } else {
            lockRef.current = false;
          }
          spawnBurst(targetBtn, isPuppy ? "left" : "right");
        },
      })
      .to(treat, {
        y: Math.min(dy * 0.25, -62),
        duration: 0.26,
        ease: "power2.out",
      })
      .to(treat, {
        y: dy,
        scale: 0.42,
        duration: 0.3,
        ease: "power2.in",
      });
  };

  useGSAP(
    () => {
      const root = heroRef.current;
      if (!root) return;

      const mm = runResponsiveMotion(root, ({ reduceMotion }) => {
        if (reduceMotion) return;

        const intro = gsap.timeline({ defaults: { ease: "power3.out" } });
        intro
          .from(".clinic-peek-title", {
            y: 18,
            opacity: 0,
            duration: 0.62,
            clearProps: "transform,opacity",
          })
          .from(
            [".clinic-peek-cta", ".clinic-treat-btn"],
            {
              y: 12,
              opacity: 0,
              duration: 0.48,
              stagger: 0.07,
              clearProps: "transform,opacity",
            },
            "-=0.32"
          )
          .from(
            ".clinic-peek-puppy",
            {
              xPercent: -18,
              opacity: 0,
              duration: 0.7,
              ease: "back.out(1.2)",
              clearProps: "transform,opacity",
            },
            "-=0.35"
          )
          .from(
            ".clinic-peek-kitten",
            {
              xPercent: 18,
              opacity: 0,
              duration: 0.7,
              ease: "back.out(1.2)",
              clearProps: "transform,opacity",
            },
            "-=0.6"
          );

        intro.add(() => {
          const puppyWiggle = gsap.timeline({
            repeat: -1,
            defaults: { transformOrigin: "0% 62%", ease: "sine.inOut" },
          });
          puppyWiggle
            .to(".clinic-peek-puppy", { rotation: 3.4, y: -5, x: 4, scale: 1.015, duration: 1.25 })
            .to(".clinic-peek-puppy", { rotation: -1.8, y: 1, x: -1, scale: 1, duration: 1.15 })
            .to(".clinic-peek-puppy", { rotation: 2.4, y: -3.5, x: 3, scale: 1.01, duration: 0.95 })
            .to(".clinic-peek-puppy", { rotation: 0, y: 0, x: 0, scale: 1, duration: 1.05 });

          const kittenWiggle = gsap.timeline({
            repeat: -1,
            delay: 0.35,
            defaults: { transformOrigin: "100% 62%", ease: "sine.inOut" },
          });
          kittenWiggle
            .to(".clinic-peek-kitten", { rotation: -3.4, y: -5, x: -4, scale: 1.015, duration: 1.3 })
            .to(".clinic-peek-kitten", { rotation: 1.8, y: 1, x: 1, scale: 1, duration: 1.2 })
            .to(".clinic-peek-kitten", { rotation: -2.4, y: -3.5, x: -3, scale: 1.01, duration: 1.0 })
            .to(".clinic-peek-kitten", { rotation: 0, y: 0, x: 0, scale: 1, duration: 1.1 });
        });
      });

      return () => mm.revert();
    },
    { scope: heroRef }
  );

  return (
    <section ref={heroRef} className="clinic-peek-hero">
        <div ref={fxLayerRef} className="clinic-fx-layer" aria-hidden="true" />

        <div className="wrap clinic-peek-copy">
          <h1 className="clinic-peek-title">
            {as
              ? "প্ৰতিটো কণমানি ভৰিৰ বাবে উন্নত যত্ন।"
              : "Better care for every little paw."}
          </h1>

          <div className="clinic-peek-actions">
            <div className="clinic-cta-stage">
              <LogoHideAndSeek />
              <Link className="clinic-peek-cta" href="/book">
                {t("Book Appointment", "সাক্ষাতৰ অনুৰোধ কৰক")}
              </Link>
            </div>

            <div className="clinic-treat-row">
              <button
                ref={puppyTreatBtnRef}
                type="button"
                className="clinic-treat-btn"
                onClick={() => tossTreat("puppy")}
                aria-live="polite"
              >
                <Bone size={15} strokeWidth={2} aria-hidden="true" />
                <span>{puppyMsg || t("Feed puppy", "পোৱালিক খাদ্য")}</span>
              </button>

              <button
                ref={kittenTreatBtnRef}
                type="button"
                className="clinic-treat-btn"
                onClick={() => tossTreat("kitten")}
                aria-live="polite"
              >
                <Fish size={15} strokeWidth={2} aria-hidden="true" />
                <span>{kittenMsg || t("Feed kitten", "মেকুৰীক খাদ্য")}</span>
              </button>
            </div>
          </div>
        </div>

        <div className="clinic-peek-stage">
          <button
            ref={puppyBtnRef}
            type="button"
            className="clinic-peek-pet clinic-peek-puppy"
            onClick={() => triggerPlayWiggle(puppyBtnRef.current, "left")}
            aria-label={t("Play with puppy", "কুকুৰ পোৱালিৰ সৈতে খেলক")}
          >
            <span className="clinic-peek-inner">
              <picture>
                <source
                  srcSet="/tenderpaws-assets/characters/peek/tp-peek-puppy.webp"
                  type="image/webp"
                />
                <img
                  src="/tenderpaws-assets/characters/peek/tp-peek-puppy.png"
                  width={520}
                  height={716}
                  fetchPriority="high"
                  decoding="async"
                  draggable={false}
                  alt=""
                />
              </picture>
            </span>
          </button>

          <button
            ref={kittenBtnRef}
            type="button"
            className="clinic-peek-pet clinic-peek-kitten"
            onClick={() => triggerPlayWiggle(kittenBtnRef.current, "right")}
            aria-label={t("Play with kitten", "মেকুৰী পোৱালিৰ সৈতে খেলক")}
          >
            <span className="clinic-peek-inner">
              <picture>
                <source
                  srcSet="/tenderpaws-assets/characters/peek/tp-peek-kitten.webp"
                  type="image/webp"
                />
                <img
                  src="/tenderpaws-assets/characters/peek/tp-peek-kitten.png"
                  width={490}
                  height={678}
                  fetchPriority="high"
                  decoding="async"
                  draggable={false}
                  alt=""
                />
              </picture>
            </span>
          </button>
        </div>
      </section>
  );
}
