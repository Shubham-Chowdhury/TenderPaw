"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/motion/gsap";
import { runResponsiveMotion } from "@/lib/motion/reduced-motion";

export function LogoHideAndSeek() {
  const svgRef = useRef<SVGSVGElement>(null);

  useGSAP(
    () => {
      const svg = svgRef.current;
      if (!svg) return;

      const mm = runResponsiveMotion(svg, ({ reduceMotion }) => {
        const cat = svg.querySelector(".lhs-cat");
        const dog = svg.querySelector(".lhs-dog");
        const q = svg.querySelector(".lhs-q");
        const bang = svg.querySelector(".lhs-bang");
        const heart = svg.querySelector(".lhs-heart");
        if (!cat || !dog || !q || !bang || !heart) return;

        // Clean initial/reduced-motion vignette: dog peeking over Tender, cat peeking over Paws
        gsap.set(dog, { x: 48, y: 12, rotation: 0, opacity: 1 });
        gsap.set(cat, { x: 148, y: 12, rotation: 0, opacity: 1 });
        gsap.set([q, bang, heart], { opacity: 0, scale: 0.4, transformOrigin: "50% 80%" });

        if (reduceMotion) return;

        // Hide both behind the TenderPaws wordmark to start the 2-round game
        gsap.set(cat, { x: 148, y: 31, rotation: 0 });
        gsap.set(dog, { x: 48, y: 31, rotation: 0 });

        const tl = gsap.timeline({ repeat: -1 });

        // ---- Round 1: Cat hides behind "Paws", Puppy seeks over "Tender" ----
        tl.to(cat, { y: 13, duration: 0.42, ease: "back.out(1.6)" })
          .to(cat, { y: 15, rotation: 3, duration: 0.35, ease: "sine.inOut" })
          .to(dog, { x: 48, y: 9, duration: 0.42, ease: "back.out(1.5)" }, "-=0.2")
          .to(dog, { rotation: -7, duration: 0.28, ease: "sine.inOut" })
          .to(q, { attr: { transform: "translate(64 4)" }, opacity: 1, scale: 1, duration: 0.24, ease: "back.out(2)" }, "-=0.18")
          .to(dog, { rotation: 8, duration: 0.36, ease: "sine.inOut" })
          .to(q, { opacity: 0, scale: 0.5, duration: 0.18 })
          // Cat pops up playfully -> found!
          .to(cat, { y: 6, rotation: -5, duration: 0.22, ease: "back.out(2.2)" })
          .to(bang, { attr: { transform: "translate(166 2)" }, opacity: 1, scale: 1, duration: 0.2, ease: "back.out(2.4)" }, "-=0.14")
          .to(dog, { y: 4, rotation: 0, duration: 0.16, ease: "power2.out" }, "-=0.16")
          .to(dog, { y: 10, duration: 0.18, ease: "power2.in" })
          .to(heart, { attr: { transform: "translate(106 2)" }, opacity: 1, scale: 1, y: -5, duration: 0.38, ease: "back.out(1.8)" }, "-=0.1")
          .to([bang, heart], { opacity: 0, y: -12, scale: 0.5, duration: 0.32 }, "+=0.25")
          // Duck smoothly behind the letters
          .to([cat, dog], { y: 31, rotation: 0, duration: 0.36, ease: "power2.in", stagger: 0.08 })
          .to({}, { duration: 0.35 })

          // ---- Round 2: Swap! Puppy hides right of "Paws", Cat seeks over "Tender" ----
          .set(dog, { x: 158, y: 31, rotation: 0 })
          .set(cat, { x: 54, y: 31, rotation: 0 })
          .to(dog, { y: 12, duration: 0.42, ease: "back.out(1.6)" })
          .to(dog, { rotation: -4, duration: 0.3, ease: "sine.inOut" })
          .to(cat, { y: 9, duration: 0.4, ease: "back.out(1.6)" }, "-=0.15")
          .to(q, { attr: { transform: "translate(74 4)" }, y: 0, opacity: 1, scale: 1, duration: 0.24, ease: "back.out(2)" }, "-=0.12")
          .to(cat, { rotation: 8, duration: 0.32, ease: "sine.inOut" })
          .to(cat, { rotation: -6, duration: 0.3, ease: "sine.inOut" })
          .to(q, { opacity: 0, scale: 0.5, duration: 0.18 })
          // Puppy pops up happily -> found!
          .to(dog, { y: 5, rotation: 6, duration: 0.22, ease: "back.out(2.2)" })
          .to(bang, { attr: { transform: "translate(178 2)" }, y: 0, opacity: 1, scale: 1, duration: 0.2, ease: "back.out(2.4)" }, "-=0.14")
          .to(cat, { y: 4, rotation: 0, duration: 0.16, ease: "power2.out" }, "-=0.16")
          .to(cat, { y: 10, duration: 0.18, ease: "power2.in" })
          .to(heart, { attr: { transform: "translate(110 2)" }, y: -5, opacity: 1, scale: 1, duration: 0.38, ease: "back.out(1.8)" }, "-=0.1")
          .to([bang, heart], { opacity: 0, y: -12, scale: 0.5, duration: 0.32 }, "+=0.25")
          .to([cat, dog], { y: 31, rotation: 0, duration: 0.38, ease: "power2.in", stagger: 0.08 })
          .to({}, { duration: 0.35 });
      });

      return () => mm.revert();
    },
    { scope: svgRef }
  );

  return (
    <svg
      ref={svgRef}
      className="logo-hide-seek"
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 220 56"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        {/* Clips cleanly along the upper midline of TenderPaws so pets vanish behind the letters */}
        <clipPath id="lhs-wordmark-clip">
          <rect x="0" y="0" width="220" height="31" />
        </clipPath>
      </defs>

      <g clipPath="url(#lhs-wordmark-clip)">
        {/* Tiny 2D Hand-Drawn Pencil Cat (center-aligned at local x=0..28, y=0..24) */}
        <g
          className="lhs-cat"
          stroke="#3B423D"
          strokeWidth="1.45"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {/* Tail tip peeking */}
          <path d="M24 18 C30 15, 31 9, 27.5 6.5" fill="none" strokeWidth="1.35" />
          {/* Ears */}
          <path d="M4.5 9.5 L5.5 2 L11.5 6.5" fill="#FAF8F2" />
          <path d="M16.5 6.5 L22.5 2 L23.5 9.5" fill="#FAF8F2" />
          <path d="M7.2 7.5 L7.6 4.8 M20.8 7.5 L20.6 4.8" stroke="#69716B" strokeWidth="0.8" />
          {/* Head */}
          <ellipse cx="14" cy="12.5" rx="10.2" ry="7.8" fill="#FAF8F2" />
          {/* Eyes */}
          <circle cx="10.4" cy="12" r="1.25" fill="#2F3631" stroke="none" />
          <circle cx="17.6" cy="12" r="1.25" fill="#2F3631" stroke="none" />
          {/* Nose & w mouth */}
          <path d="M13.2 14.3 L14.8 14.3 L14 15.2 Z" fill="#3B423D" strokeWidth="0.7" />
          <path d="M11.8 16.2 Q12.9 17.3, 14 15.8 Q15.1 17.3, 16.2 16.2" fill="none" strokeWidth="1" />
          {/* Whiskers */}
          <path d="M6.5 13.2 L1.5 12.2 M6.5 14.8 L1.8 15.5 M21.5 13.2 L26.5 12.2 M21.5 14.8 L26.2 15.5" stroke="#5E6760" strokeWidth="0.8" />
          {/* Tiny front paws hooking onto letters */}
          <ellipse cx="9.2" cy="19.6" rx="2.7" ry="1.8" fill="#FAF8F2" strokeWidth="1.25" />
          <ellipse cx="18.8" cy="19.6" rx="2.7" ry="1.8" fill="#FAF8F2" strokeWidth="1.25" />
        </g>

        {/* Tiny 2D Hand-Drawn Pencil Puppy (center-aligned at local x=0..30, y=0..24) */}
        <g
          className="lhs-dog"
          stroke="#3B423D"
          strokeWidth="1.45"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {/* Wagging tail tip */}
          <path d="M25.5 17 C29.5 14.5, 31 10.5, 29.5 8" fill="none" strokeWidth="1.35" />
          {/* Head */}
          <ellipse cx="15" cy="12" rx="10.2" ry="8" fill="#FAF8F2" />
          {/* Soft floppy rounded ears */}
          <path d="M6.5 7.5 C2.5 8, 1.5 13.5, 3.8 17 C5 18.4, 7.2 16.8, 7.4 13.6" fill="#FAF8F2" />
          <path d="M23.5 7.5 C27.5 8, 28.5 13.5, 26.2 17 C25 18.4, 22.8 16.8, 22.6 13.6" fill="#FAF8F2" />
          {/* Subtle pencil eyebrow ticks */}
          <path d="M10.5 8.2 Q11.8 7.5, 13 8.2 M17 8.2 Q18.2 7.5, 19.5 8.2" stroke="#69716B" strokeWidth="0.8" fill="none" />
          {/* Eyes */}
          <circle cx="11.6" cy="11.4" r="1.3" fill="#2F3631" stroke="none" />
          <circle cx="18.4" cy="11.4" r="1.3" fill="#2F3631" stroke="none" />
          {/* Rounded dark button nose */}
          <ellipse cx="15" cy="14" rx="2.1" ry="1.4" fill="#3B423D" stroke="none" />
          {/* Happy smile */}
          <path d="M12.2 15.8 Q15 18.4, 17.8 15.8" fill="none" strokeWidth="1.1" />
          {/* Tiny front paws hooking onto letters */}
          <ellipse cx="10.2" cy="19.6" rx="2.8" ry="1.9" fill="#FAF8F2" strokeWidth="1.25" />
          <ellipse cx="19.8" cy="19.6" rx="2.8" ry="1.9" fill="#FAF8F2" strokeWidth="1.25" />
        </g>
      </g>

      {/* Tiny sketched emotes (?, !, ♡) */}
      <g className="lhs-q" transform="translate(64 4)">
        <path
          d="M2.2 4.2 C2.2 2.4, 4.8 1.8, 5.8 3.2 C6.6 4.4, 4.5 5.4, 4.3 7.2"
          fill="none"
          stroke="#3B423D"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        <circle cx="4.3" cy="9.6" r="0.95" fill="#3B423D" />
      </g>

      <g className="lhs-bang" transform="translate(166 2)">
        <path d="M3 1.5 L3 7.2" stroke="#174D38" strokeWidth="1.6" strokeLinecap="round" />
        <circle cx="3" cy="9.8" r="1" fill="#174D38" />
      </g>

      <g className="lhs-heart" transform="translate(106 2)">
        <path
          d="M5 8.8 C2 6.8, 0.8 4.8, 1.4 3 C2 1.4, 4 1.6, 5 3.1 C6 1.6, 8 1.4, 8.6 3 C9.2 4.8, 8 6.8, 5 8.8 Z"
          fill="#E58B7B"
          stroke="#A6533D"
          strokeWidth="0.9"
          strokeLinejoin="round"
        />
      </g>
    </svg>
  );
}
