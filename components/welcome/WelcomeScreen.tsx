"use client";

import Link from "next/link";
import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/motion/gsap";
import { runResponsiveMotion } from "@/lib/motion/reduced-motion";
import { GoldenPuppyMascot } from "./GoldenPuppyMascot";
import { PencilCat } from "./PencilCat";
import {
  BotanicalSprig,
  FloatingPaw,
  TenderPawsLogoEmblem,
} from "./WelcomeDecor";

const BLINK_ORDER = [0, 1, 2, 3, 2, 4, 0];

export function WelcomeScreen() {
  const rootRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const root = rootRef.current;
      if (!root) return;

      const mm = runResponsiveMotion(root, ({ reduceMotion }) => {
        const pawPaths = root.querySelectorAll<SVGGeometryElement>(
          "#tp-logo-paw .paw-path"
        );
        const pawGroup = root.querySelector(".paw-stroke-group");

        if (reduceMotion) {
          if (pawGroup) gsap.set(pawGroup, { fillOpacity: 1 });
          return;
        }

        // Stroke draw-on for logo emblem
        pawPaths.forEach((path) => {
          const len =
            typeof path.getTotalLength === "function"
              ? path.getTotalLength()
              : 120;
          gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
        });
        if (pawGroup) gsap.set(pawGroup, { fillOpacity: 0 });

        const delayedCalls: gsap.core.Tween[] = [];
        const introTl = gsap.timeline({
          defaults: { ease: "power3.out" },
          onComplete: () => {
            startIdleLoops();
          },
        });

        // 1. Logo stroke draw -> fill -> enlarged wordmark
        introTl
          .to(pawPaths, {
            strokeDashoffset: 0,
            duration: 0.72,
            stagger: 0.06,
            ease: "power2.inOut",
          })
          .to(
            pawGroup,
            { fillOpacity: 1, duration: 0.36, ease: "power2.out" },
            "-=0.2"
          )
          .from(
            ".welcome-brand-name",
            { y: 10, opacity: 0, duration: 0.45, clearProps: "transform,opacity" },
            "-=0.24"
          )
          // 2. Mascot & flanking botanicals settle
          .from(
            ".tp-mascot-rig",
            {
              y: 24,
              scale: 0.96,
              opacity: 0,
              duration: 0.76,
              ease: "back.out(1.14)",
              clearProps: "transform,opacity",
            },
            "-=0.3"
          )
          .from(
            [".welcome-botanical-l", ".welcome-botanical-r"],
            {
              scale: 0.9,
              opacity: 0,
              duration: 0.65,
              stagger: 0.08,
              clearProps: "transform,opacity",
            },
            "-=0.56"
          )
          // 3. Roaming pencil cat track, primary CTA & journey line
          .from(
            [".welcome-cat-track", ".welcome-cta", ".welcome-journey"],
            {
              y: 12,
              opacity: 0,
              duration: 0.48,
              stagger: 0.08,
              clearProps: "transform,opacity",
            },
            "-=0.36"
          );

        function startIdleLoops() {
          // Dog idle breathing, bandana follow-through, head tilt, ears, tongue, seamless tail wag
          gsap.to(".tp-rig-body", {
            scaleY: 1.018,
            scaleX: 1.007,
            y: -2,
            duration: 2.4,
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut",
          });
          gsap.to(".tp-rig-bandana", {
            y: -2.4,
            duration: 2.4,
            delay: 0.08,
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut",
          });
          gsap.to(".tp-rig-head", {
            y: -2.8,
            rotation: 1.1,
            duration: 2.4,
            delay: 0.12,
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut",
          });
          gsap.to(".tp-rig-ear-l", {
            rotation: -3.2,
            duration: 2.8,
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut",
          });
          gsap.to(".tp-rig-ear-r", {
            rotation: 2.8,
            duration: 3.1,
            delay: 0.35,
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut",
          });
          // Smooth seamless tail wag around anatomical rump joint (734, 600)
          gsap.fromTo(
            ".tp-rig-tail",
            { rotation: -5.5 },
            {
              rotation: 7.5,
              duration: 0.56,
              repeat: -1,
              yoyo: true,
              ease: "sine.inOut",
            }
          );
          gsap.to(".tp-rig-tongue", {
            scaleY: 1.04,
            duration: 1.2,
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut",
          });

          // Randomized 5-frame natural blink
          const blinkFrames = root?.querySelectorAll(".tp-blink-frame");
          if (blinkFrames && blinkFrames.length > 0) {
            const runBlink = () => {
              const blinkTl = gsap.timeline({
                onComplete: () => {
                  const next = gsap.utils.random(2.8, 5.2);
                  delayedCalls.push(gsap.delayedCall(next, runBlink));
                },
              });
              BLINK_ORDER.forEach((idx, step) => {
                const time = step === 4 ? step * 0.045 + 0.055 : step * 0.045;
                blinkTl.call(
                  () => {
                    blinkFrames.forEach((el, i) => {
                      gsap.set(el, { opacity: i === idx ? 1 : 0 });
                    });
                  },
                  [],
                  time
                );
              });
            };
            delayedCalls.push(gsap.delayedCall(1.6, runBlink));
          }

          // Restored floating paw accents & gentle swaying botanical leaves
          root?.querySelectorAll(".welcome-paw").forEach((paw, i) => {
            gsap.to(paw, {
              y: i % 2 === 0 ? -8 : 8,
              rotation: i % 2 === 0 ? "+=5" : "-=5",
              duration: 3.6 + i * 0.6,
              repeat: -1,
              yoyo: true,
              ease: "sine.inOut",
            });
          });
          gsap.to(".welcome-botanical-l", {
            rotation: 2.6,
            duration: 4.2,
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut",
          });
          gsap.to(".welcome-botanical-r", {
            rotation: -2.4,
            duration: 4.6,
            delay: 0.5,
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut",
          });

          // Tiny 2D pencil cat gentle walk: svgOrigin pins hip joints inside filled torso!
          gsap.to(".pencil-cat-leg-bl", {
            rotation: -8,
            svgOrigin: "31 36",
            duration: 0.38,
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut",
          });
          gsap.to(".pencil-cat-leg-br", {
            rotation: 8,
            svgOrigin: "38 36",
            duration: 0.38,
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut",
          });
          gsap.to(".pencil-cat-leg-fl", {
            rotation: 8,
            svgOrigin: "50 36",
            duration: 0.38,
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut",
          });
          gsap.to(".pencil-cat-leg-fr", {
            rotation: -8,
            svgOrigin: "56 36",
            duration: 0.38,
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut",
          });
          gsap.to(".pencil-cat-body-group", {
            y: -1.1,
            duration: 0.19,
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut",
          });
          gsap.to(".pencil-cat-tail", {
            rotation: 6,
            svgOrigin: "27 35",
            duration: 0.68,
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut",
          });

          // Calm stroll left -> right -> turn around -> left right above Get Started
          const stroll = gsap.timeline({ repeat: -1 });
          stroll
            .fromTo(
              ".welcome-cat-walker",
              { x: -46, scaleX: 1 },
              { x: 46, duration: 5.0, ease: "none" }
            )
            .to({}, { duration: 0.65 })
            .set(".welcome-cat-walker", { scaleX: -1 })
            .to(".welcome-cat-walker", { x: -46, duration: 5.0, ease: "none" })
            .to({}, { duration: 0.65 })
            .set(".welcome-cat-walker", { scaleX: 1 });
        }

        return () => {
          delayedCalls.forEach((dc) => dc.kill());
        };
      });

      return () => {
        mm.revert();
      };
    },
    { scope: rootRef }
  );

  return (
    <div ref={rootRef} className="welcome-page">
      <a className="skip" href="#welcome-main">
        Skip to content
      </a>

      {/* Restored soft atmospheric peach/sage organic background blobs & ring */}
      <div className="welcome-bg" aria-hidden="true">
        <span className="welcome-blob welcome-blob-peach" />
        <span className="welcome-blob welcome-blob-sage" />
        <span className="welcome-blob welcome-blob-ring" />
      </div>

      <main id="welcome-main" tabIndex={-1} className="welcome-shell">
        <h1 className="sr-only">TenderPaws</h1>

        <div className="welcome-grid">
          {/* Left column on desktop / split top+bottom via display:contents on mobile */}
          <div className="welcome-copy">
            {/* 1. Enlarged TenderPaws logo only (no subtitle, no heading, no lead) */}
            <header className="welcome-brand">
              <TenderPawsLogoEmblem className="welcome-logo-paw" />
              <span className="welcome-brand-name">TenderPaws</span>
            </header>

            {/* 3. Tiny 2D pencil-drawn roaming cat immediately above CTA + button + bottom line */}
            <div className="welcome-actions">
              <div className="welcome-cat-track" aria-hidden="true">
                <div className="welcome-cat-walker">
                  <PencilCat />
                </div>
              </div>

              <Link href="/en" className="welcome-cta">
                <span>Get Started</span>
                <svg
                  className="welcome-cta-arrow"
                  viewBox="0 0 24 24"
                  width="20"
                  height="20"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                  focusable="false"
                >
                  <path d="M5 12h14" />
                  <path d="m13 6 6 6-6 6" />
                </svg>
              </Link>

              <p className="welcome-journey">
                Here for every stage of their journey.
              </p>
            </div>
          </div>

          {/* 2. Large uncropped 3D golden retriever mascot with aura, botanicals & floating paws */}
          <div className="welcome-stage">
            <div className="welcome-aura" aria-hidden="true" />
            <BotanicalSprig className="welcome-botanical welcome-botanical-l" />
            <BotanicalSprig
              className="welcome-botanical welcome-botanical-r"
              mirrored
            />
            <FloatingPaw className="welcome-paw welcome-paw-1" />
            <FloatingPaw className="welcome-paw welcome-paw-2" />
            <FloatingPaw className="welcome-paw welcome-paw-3" />

            <div className="welcome-mascot-wrap">
              <GoldenPuppyMascot />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
