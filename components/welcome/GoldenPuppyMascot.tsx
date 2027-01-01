"use client";

import manifest from "@/public/mascots/golden-puppy/rig-manifest.json";
import { usePrefersReducedMotion } from "@/lib/motion/reduced-motion";

const BASE = "/mascots/golden-puppy/";

const RIG_PARTS = manifest.layers.filter(
  (layer) => layer.name !== "eyes-open" && layer.name !== "eyes-closed"
);

const BLINK_FRAMES = manifest.sequences.blink.frames;

const BLINK_BOX = {
  left: "25.625%", // 246 / 960
  top: "18.246%", // 208 / 1140
  width: "37.5%", // 360 / 960
  height: "14.737%", // 168 / 1140
};

export function GoldenPuppyMascot({ className }: { className?: string }) {
  const prefersReducedMotion = usePrefersReducedMotion();

  return (
    <div
      className={className ? `tp-mascot-rig ${className}` : "tp-mascot-rig"}
      role="img"
      aria-label="TenderPaws golden retriever puppy mascot wearing a forest-green bandana"
    >
      {prefersReducedMotion ? (
        <picture className="tp-rig-static">
          <source srcSet={BASE + manifest.master.webp} type="image/webp" />
          <img
            src={BASE + manifest.master.png}
            alt=""
            width={manifest.master.width}
            height={manifest.master.height}
            decoding="async"
            fetchPriority="high"
            draggable={false}
          />
        </picture>
      ) : (
        <>
          {/* Modular rig layers positioned strictly from rig-manifest.json (zero cropping) */}
          {RIG_PARTS.map((layer) => (
            <picture
              key={layer.name}
              className={`tp-rig-layer tp-rig-${layer.name}`}
              style={{
                position: "absolute",
                left: `${layer.leftPct}%`,
                top: `${layer.topPct}%`,
                width: `${layer.widthPct}%`,
                height: `${layer.heightPct}%`,
                zIndex: layer.zIndex,
                transformOrigin: layer.transformOrigin,
                overflow: "visible",
              }}
            >
              <source srcSet={BASE + layer.webp} type="image/webp" />
              <img
                src={BASE + layer.png}
                alt=""
                width={layer.width}
                height={layer.height}
                decoding="async"
                fetchPriority={
                  layer.name === "body" || layer.name === "head" ? "high" : "auto"
                }
                draggable={false}
              />
            </picture>
          ))}

          {/* Z-70: Sequential blinking frames aligned to eye slot (246, 208) */}
          {BLINK_FRAMES.map((frame, i) => (
            <picture
              key={`blink-${frame.frame}`}
              className="tp-blink-frame"
              style={{
                position: "absolute",
                ...BLINK_BOX,
                zIndex: 70,
                opacity: i === 0 ? 1 : 0,
                overflow: "visible",
              }}
            >
              <source srcSet={BASE + frame.webp} type="image/webp" />
              <img
                src={BASE + frame.png}
                alt=""
                width={360}
                height={168}
                decoding="async"
                fetchPriority={i === 0 ? "high" : "auto"}
                draggable={false}
              />
            </picture>
          ))}
        </>
      )}
    </div>
  );
}
