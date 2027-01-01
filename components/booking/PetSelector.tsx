"use client";

import { useRef } from "react";
import {
  animateAvatarBounce,
  animateTapPop,
} from "@/lib/animations/booking.gsap";
import {
  PET_AVATARS,
  type PetKind,
  VISIT_REASONS,
  type VisitReason,
} from "./types";

interface PetSelectorProps {
  pet: PetKind;
  reason: VisitReason;
  onPetChange: (pet: PetKind) => void;
  onReasonChange: (reason: VisitReason) => void;
}

const PET_OPTIONS: PetKind[] = ["Dog", "Cat"];

export function PetSelector({
  pet,
  reason,
  onPetChange,
  onReasonChange,
}: PetSelectorProps) {
  const avatarRefs = useRef<Record<PetKind, HTMLImageElement | null>>({
    Dog: null,
    Cat: null,
  });

  const handlePetSelect = (
    kind: PetKind,
    cardEl: HTMLButtonElement
  ) => {
    onPetChange(kind);
    animateTapPop(cardEl);
    animateAvatarBounce(avatarRefs.current[kind]);
  };

  const handleReasonSelect = (
    nextReason: VisitReason,
    chipEl: HTMLButtonElement
  ) => {
    onReasonChange(nextReason);
    animateTapPop(chipEl);
  };

  return (
    <>
      <section
        className="book-section"
        data-book-section
        aria-labelledby="book-pet-heading"
      >
        <h2 id="book-pet-heading" className="book-section-title">
          Who is visiting?
        </h2>

        <div
          className="book-pet-grid"
          role="radiogroup"
          aria-labelledby="book-pet-heading"
        >
          {PET_OPTIONS.map((kind) => {
            const isSelected = pet === kind;
            const avatar = PET_AVATARS[kind];
            return (
              <button
                key={kind}
                type="button"
                role="radio"
                aria-checked={isSelected}
                className={`book-pet-card${isSelected ? " is-selected" : ""}`}
                onClick={(e) => handlePetSelect(kind, e.currentTarget)}
              >
                <span className="book-pet-avatar-wrap" aria-hidden="true">
                  <picture>
                    <source srcSet={avatar.webp} type="image/webp" />
                    <img
                      ref={(node) => {
                        avatarRefs.current[kind] = node;
                      }}
                      src={avatar.png}
                      alt=""
                      width={88}
                      height={88}
                      decoding="async"
                      draggable={false}
                      className="book-pet-avatar"
                    />
                  </picture>
                </span>
                <span className="book-pet-label">{kind}</span>
              </button>
            );
          })}
        </div>
      </section>

      <section
        className="book-section"
        data-book-section
        aria-labelledby="book-reason-heading"
      >
        <h2 id="book-reason-heading" className="book-section-title">
          Reason for visit
        </h2>

        <div
          className="book-reason-row"
          role="radiogroup"
          aria-labelledby="book-reason-heading"
        >
          {VISIT_REASONS.map((item) => {
            const isSelected = reason === item;
            const isEmergency = item === "Emergency";
            return (
              <button
                key={item}
                type="button"
                role="radio"
                aria-checked={isSelected}
                className={[
                  "book-reason-chip",
                  isSelected ? "is-selected" : "",
                  isEmergency ? "is-emergency" : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
                onClick={(e) => handleReasonSelect(item, e.currentTarget)}
              >
                {item}
              </button>
            );
          })}
        </div>
      </section>
    </>
  );
}
