"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { initBookingEntrance } from "@/lib/animations/booking.gsap";
import { ConfirmBookingSheet } from "./ConfirmBookingSheet";
import { DateAndTimePicker } from "./DateAndTimePicker";
import { DoctorSelector } from "./DoctorSelector";
import { PetSelector } from "./PetSelector";
import {
  BASE_TIME_SLOTS,
  DEMO_DOCTORS,
  type DayOption,
  type DoctorOption,
  type PetKind,
  type TimeSlot,
  type VisitReason,
} from "./types";

interface BookingFlowProps {
  todayIso: string;
  nowMinutesIst: number;
  initialReason?: VisitReason;
}

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;
const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

function buildDays(todayIso: string, startOffset: number): DayOption[] {
  const [y, m, d] = todayIso.split("-").map(Number);
  const days: DayOption[] = [];
  for (let i = 0; i < 7; i++) {
    const dt = new Date(Date.UTC(y, m - 1, d + startOffset + i));
    const iso = dt.toISOString().slice(0, 10);
    days.push({
      iso,
      weekdayShort: WEEKDAYS[dt.getUTCDay()],
      dayNumber: String(dt.getUTCDate()),
      monthShort: MONTHS[dt.getUTCMonth()],
      isToday: startOffset === 0 && i === 0,
      dayIndex: i,
    });
  }
  return days;
}

function buildSlotsForDay(day: DayOption, nowMinutesIst: number): TimeSlot[] {
  // Always keep 05:00 PM unavailable on the default selected day (dayIndex 0) so the
  // muted bottom-right slot matches the design; vary one unavailable slot on alternating days.
  const unavailableId =
    day.dayIndex % 3 === 1
      ? "15:30"
      : day.dayIndex % 3 === 2
        ? "14:00"
        : "17:00";

  return BASE_TIME_SLOTS.map((slot) => {
    const isPastToday =
      day.isToday && slot.minutesFromMidnight <= nowMinutesIst + 30;
    const isBlocked = slot.id === unavailableId;
    return {
      ...slot,
      available: !isPastToday && !isBlocked,
    };
  });
}

export function BookingFlow({
  todayIso,
  nowMinutesIst,
  initialReason,
}: BookingFlowProps) {
  const router = useRouter();
  const pageRef = useRef<HTMLDivElement>(null);
  const ctaRef = useRef<HTMLButtonElement>(null);

  const startOffset = useMemo(() => {
    const hasOpenToday = BASE_TIME_SLOTS.some(
      (s) => s.id !== "17:00" && s.minutesFromMidnight > nowMinutesIst + 30
    );
    return hasOpenToday ? 0 : 1;
  }, [nowMinutesIst]);

  const days = useMemo(
    () => buildDays(todayIso, startOffset),
    [todayIso, startOffset]
  );

  const dayAvailability = useMemo(
    () =>
      Object.fromEntries(
        days.map((d) => [
          d.iso,
          buildSlotsForDay(d, nowMinutesIst).some((s) => s.available),
        ])
      ),
    [days, nowMinutesIst]
  );

  const initialDay = days[0];

  const [pet, setPet] = useState<PetKind>("Dog");
  const [reason, setReason] = useState<VisitReason>(initialReason ?? "Check-up");
  const [doctor, setDoctor] = useState<DoctorOption>(DEMO_DOCTORS[0]);
  const [selectedDateIso, setSelectedDateIso] = useState(initialDay.iso);

  const selectedDay = useMemo(
    () => days.find((d) => d.iso === selectedDateIso) ?? initialDay,
    [days, selectedDateIso, initialDay]
  );

  const timeSlots = useMemo(
    () => buildSlotsForDay(selectedDay, nowMinutesIst),
    [selectedDay, nowMinutesIst]
  );

  const defaultSlotFor = (slots: TimeSlot[]) =>
    slots.find((s) => s.id === "10:30" && s.available) ??
    slots.find((s) => s.available) ??
    slots[0];

  const [selectedTimeId, setSelectedTimeId] = useState(() =>
    defaultSlotFor(buildSlotsForDay(initialDay, nowMinutesIst)).id
  );
  const [sheetOpen, setSheetOpen] = useState(false);

  const selectedSlot = useMemo(() => {
    const match = timeSlots.find((s) => s.id === selectedTimeId && s.available);
    return match ?? defaultSlotFor(timeSlots);
  }, [timeSlots, selectedTimeId]);

  useEffect(() => {
    const root = pageRef.current;
    if (!root) return;
    const ctx = initBookingEntrance(root);
    return () => ctx.revert();
  }, []);

  const handleDateChange = (nextIso: string) => {
    if (!dayAvailability[nextIso]) return;
    setSelectedDateIso(nextIso);
    const nextDay = days.find((d) => d.iso === nextIso) ?? initialDay;
    const nextSlots = buildSlotsForDay(nextDay, nowMinutesIst);
    const keepsCurrent = nextSlots.some(
      (s) => s.id === selectedTimeId && s.available
    );
    if (!keepsCurrent) {
      setSelectedTimeId(defaultSlotFor(nextSlots).id);
    }
  };

  const handleBack = () => {
    if (
      typeof document !== "undefined" &&
      document.referrer &&
      document.referrer.startsWith(window.location.origin)
    ) {
      router.back();
      return;
    }
    router.push("/en");
  };

  const handleSheetClose = () => {
    setSheetOpen(false);
    window.requestAnimationFrame(() => {
      ctaRef.current?.focus({ preventScroll: true });
    });
  };

  const ctaLabel = `Confirm · ${selectedDay.weekdayShort}, ${selectedSlot.label}`;

  return (
    <div ref={pageRef} className="book-page">
      <div className="book-shell">
        <header className="book-header">
          <button
            type="button"
            className="book-back-btn"
            onClick={handleBack}
            aria-label="Go back"
          >
            <ArrowLeft size={22} strokeWidth={2} aria-hidden="true" />
          </button>
          <h1 className="book-title">Book a Visit</h1>
          <span className="book-header-spacer" aria-hidden="true" />
        </header>

        <main id="main" className="book-main">
          <PetSelector
            pet={pet}
            reason={reason}
            onPetChange={setPet}
            onReasonChange={setReason}
          />

          <DoctorSelector
            doctors={DEMO_DOCTORS}
            selectedDoctorId={doctor.id}
            onDoctorChange={setDoctor}
          />

          <DateAndTimePicker
            days={days}
            dayAvailability={dayAvailability}
            selectedDateIso={selectedDateIso}
            timeSlots={timeSlots}
            selectedTimeId={selectedSlot.id}
            onDateChange={handleDateChange}
            onTimeChange={(slot) => setSelectedTimeId(slot.id)}
          />
        </main>

        <div className="book-sticky-bar" data-book-sticky-cta>
          <div className="book-sticky-inner">
            <Button
              ref={ctaRef}
              type="button"
              size="lg"
              className="book-primary-cta"
              onClick={() => setSheetOpen(true)}
            >
              <span>{ctaLabel}</span>
              <span aria-hidden="true">→</span>
            </Button>
          </div>
        </div>
      </div>

      <ConfirmBookingSheet
        open={sheetOpen}
        selection={{
          pet,
          reason,
          doctor,
          day: selectedDay,
          slot: selectedSlot,
        }}
        onClose={handleSheetClose}
      />
    </div>
  );
}
