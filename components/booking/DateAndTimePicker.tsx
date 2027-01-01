"use client";

import { useEffect, useRef } from "react";
import {
  animateTapPop,
  animateTimeSlotRefresh,
} from "@/lib/animations/booking.gsap";
import type { DayOption, TimeSlot } from "./types";

interface DateAndTimePickerProps {
  days: DayOption[];
  dayAvailability: Record<string, boolean>;
  selectedDateIso: string;
  timeSlots: TimeSlot[];
  selectedTimeId: string;
  onDateChange: (iso: string) => void;
  onTimeChange: (slot: TimeSlot) => void;
}

export function DateAndTimePicker({
  days,
  dayAvailability,
  selectedDateIso,
  timeSlots,
  selectedTimeId,
  onDateChange,
  onTimeChange,
}: DateAndTimePickerProps) {
  const slotsGridRef = useRef<HTMLDivElement>(null);
  const prevDateRef = useRef(selectedDateIso);

  useEffect(() => {
    if (prevDateRef.current !== selectedDateIso) {
      prevDateRef.current = selectedDateIso;
      animateTimeSlotRefresh(slotsGridRef.current);
    }
  }, [selectedDateIso]);

  const handleDateSelect = (
    iso: string,
    btnEl: HTMLButtonElement
  ) => {
    onDateChange(iso);
    animateTapPop(btnEl);
  };

  const handleTimeSelect = (
    slot: TimeSlot,
    btnEl: HTMLButtonElement
  ) => {
    if (!slot.available) return;
    onTimeChange(slot);
    animateTapPop(btnEl);
  };

  return (
    <>
      <section
        className="book-section"
        data-book-section
        aria-labelledby="book-date-heading"
      >
        <h2 id="book-date-heading" className="book-section-title">
          Select date
        </h2>

        <div
          className="book-date-strip"
          role="radiogroup"
          aria-labelledby="book-date-heading"
        >
          {days.map((day) => {
            const hasOpen = dayAvailability[day.iso] !== false;
            const isSelected = hasOpen && day.iso === selectedDateIso;
            return (
              <button
                key={day.iso}
                type="button"
                role="radio"
                aria-checked={isSelected}
                disabled={!hasOpen}
                aria-label={`${day.weekdayShort} ${day.dayNumber} ${day.monthShort}${day.isToday ? " (Today)" : ""}${!hasOpen ? " (Unavailable)" : ""}`}
                className={[
                  "book-date-pill",
                  isSelected ? "is-selected" : "",
                  !hasOpen ? "is-unavailable" : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
                onClick={(e) => {
                  if (!hasOpen) return;
                  handleDateSelect(day.iso, e.currentTarget);
                }}
              >
                <span className="book-date-day">{day.weekdayShort}</span>
                <span className="book-date-num">{day.dayNumber}</span>
              </button>
            );
          })}
        </div>
      </section>

      <section
        className="book-section"
        data-book-section
        aria-labelledby="book-time-heading"
      >
        <h2 id="book-time-heading" className="book-section-title">
          Available times
        </h2>

        <div
          ref={slotsGridRef}
          className="book-time-grid"
          role="radiogroup"
          aria-labelledby="book-time-heading"
        >
          {timeSlots.map((slot) => {
            const isSelected = slot.available && slot.id === selectedTimeId;
            return (
              <button
                key={slot.id}
                type="button"
                data-time-slot
                role="radio"
                aria-checked={isSelected}
                disabled={!slot.available}
                className={[
                  "book-time-pill",
                  isSelected ? "is-selected" : "",
                  !slot.available ? "is-unavailable" : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
                onClick={(e) => handleTimeSelect(slot, e.currentTarget)}
              >
                {slot.label}
              </button>
            );
          })}
        </div>
      </section>
    </>
  );
}
