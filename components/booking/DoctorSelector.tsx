"use client";

import { animateTapPop } from "@/lib/animations/booking.gsap";
import type { DoctorOption } from "./types";

interface DoctorSelectorProps {
  doctors: DoctorOption[];
  selectedDoctorId: string;
  onDoctorChange: (doctor: DoctorOption) => void;
}

export function DoctorSelector({
  doctors,
  selectedDoctorId,
  onDoctorChange,
}: DoctorSelectorProps) {
  const handleSelect = (doc: DoctorOption, btnEl: HTMLButtonElement) => {
    onDoctorChange(doc);
    animateTapPop(btnEl);
  };

  return (
    <section
      className="book-section"
      data-book-section
      aria-labelledby="book-doctor-heading"
    >
      <h2 id="book-doctor-heading" className="book-section-title">
        Choose your doctor
      </h2>

      <div
        className="book-doc-grid"
        role="radiogroup"
        aria-labelledby="book-doctor-heading"
      >
        {doctors.map((doc) => {
          const isSelected = doc.id === selectedDoctorId;
          return (
            <button
              key={doc.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              className={`book-doc-card${isSelected ? " is-selected" : ""}`}
              onClick={(e) => handleSelect(doc, e.currentTarget)}
            >
              <span className="book-doc-avatar" aria-hidden="true">
                {doc.initials}
              </span>
              <span className="book-doc-info">
                <span className="book-doc-name">{doc.name}</span>
                <span className="book-doc-role">{doc.role}</span>
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
