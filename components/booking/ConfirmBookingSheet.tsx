"use client";

import {
  type FormEvent,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import { CalendarPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  animateBookingSuccess,
  animateSheetClose,
  animateSheetOpen,
} from "@/lib/animations/booking.gsap";
import { type BookingSelection, PET_AVATARS } from "./types";

interface ConfirmBookingSheetProps {
  open: boolean;
  selection: BookingSelection;
  onClose: () => void;
}

const PHONE_RE = /^(?:\+91|91|0)?[6-9][0-9]{9}$/;

function cleanPhone(value: string): string {
  return value.trim().replace(/[ ()-]/g, "");
}

function sanitizePhoneInput(raw: string): string {
  const hasPlus = raw.trimStart().startsWith("+");
  const digits = raw.replace(/\D/g, "");
  if (hasPlus) {
    if (digits.startsWith("91")) return "+91" + digits.slice(2, 12);
    return "+" + digits.slice(0, 12);
  }
  if (digits.startsWith("0")) return digits.slice(0, 11);
  if (digits.startsWith("91") && digits.length > 10) return digits.slice(0, 12);
  return digits.slice(0, 10);
}

function buildIcsContent(
  selection: BookingSelection,
  petLabel: string,
  reference: string
): string {
  const [y, m, d] = selection.day.iso.split("-");
  const [hh, mm] = selection.slot.time24.split(":");
  const startUtc = new Date(`${y}-${m}-${d}T${hh}:${mm}:00+05:30`);
  const endUtc = new Date(startUtc.getTime() + 30 * 60 * 1000);
  const fmt = (dt: Date) =>
    dt.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");

  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//TenderPaws Vet Clinic//Booking//EN",
    "BEGIN:VEVENT",
    `UID:${reference}@tenderpaws.clinic`,
    `DTSTAMP:${fmt(new Date())}`,
    `DTSTART:${fmt(startUtc)}`,
    `DTEND:${fmt(endUtc)}`,
    `SUMMARY:TenderPaws Vet Visit - ${petLabel} (${selection.reason})`,
    `DESCRIPTION:Appointment request ${reference} with ${selection.doctor.name} for ${petLabel} (${selection.pet}) - ${selection.reason}.`,
    "LOCATION:TenderPaws Vet Clinic, Zoo Road Tiniali, Guwahati",
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
}

function createRetryKey(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export function ConfirmBookingSheet({
  open,
  selection,
  onClose,
}: ConfirmBookingSheetProps) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [petName, setPetName] = useState("");
  const [touched, setTouched] = useState<{ name: boolean; phone: boolean }>({
    name: false,
    phone: false,
  });
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState("");
  const [confirmedRef, setConfirmedRef] = useState<string | null>(null);
  const retryKeyRef = useRef<string>(createRetryKey());
  const closingRef = useRef(false);

  const backdropRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const successRef = useRef<HTMLDivElement>(null);
  const nameInputRef = useRef<HTMLInputElement>(null);
  const phoneInputRef = useRef<HTMLInputElement>(null);

  const titleId = useId();
  const nameErrorId = useId();
  const phoneErrorId = useId();

  const summaryText = `${selection.pet} · ${selection.reason} · ${selection.day.weekdayShort}, ${selection.slot.label}`;
  const avatar = PET_AVATARS[selection.pet];

  const nameError =
    (touched.name || submitAttempted) && !name.trim()
      ? "Please enter your name."
      : "";
  const digitsOnly = phone.replace(/\D/g, "");
  const phoneError =
    (touched.phone || submitAttempted || digitsOnly.length >= 10) &&
    !PHONE_RE.test(cleanPhone(phone))
      ? "Enter a valid 10-digit mobile number (starting with 6–9)."
      : "";

  const requestClose = useCallback(() => {
    if (closingRef.current) return;
    closingRef.current = true;
    animateSheetClose(backdropRef.current, sheetRef.current, () => {
      closingRef.current = false;
      setConfirmedRef(null);
      setServerError("");
      setSubmitAttempted(false);
      setTouched({ name: false, phone: false });
      retryKeyRef.current = createRetryKey();
      onClose();
    });
  }, [onClose]);

  useEffect(() => {
    if (!open) return;
    const tl = animateSheetOpen(backdropRef.current, sheetRef.current);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        requestClose();
      }
    };
    document.addEventListener("keydown", onKeyDown);

    // Move initial focus softly into the dialog without jarring scroll jumps
    const focusTimer = window.setTimeout(() => {
      nameInputRef.current?.focus({ preventScroll: true });
    }, 120);

    return () => {
      tl?.kill();
      document.removeEventListener("keydown", onKeyDown);
      window.clearTimeout(focusTimer);
    };
  }, [open, requestClose]);

  useEffect(() => {
    if (confirmedRef && successRef.current) {
      animateBookingSuccess(successRef.current);
    }
  }, [confirmedRef]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitAttempted(true);
    setServerError("");

    const validName = Boolean(name.trim());
    const validPhone = PHONE_RE.test(cleanPhone(phone));

    if (!validName) {
      nameInputRef.current?.focus();
      return;
    }
    if (!validPhone) {
      phoneInputRef.current?.focus();
      return;
    }

    setSubmitting(true);
    try {
      // Clinic DB schedule opens at 10:00 IST; map 09:30 AM display slot cleanly
      // while preserving the exact requested slot in the appointment message.
      const apiTime =
        selection.slot.time24 < "10:00" ? "10:00" : selection.slot.time24;
      const notes =
        selection.slot.time24 < "10:00"
          ? `Doctor: ${selection.doctor.name}. Reason: ${selection.reason}. Preferred slot requested: ${selection.slot.label}.`
          : `Doctor: ${selection.doctor.name}. Reason: ${selection.reason}.`;

      const response = await fetch("/api/appointments", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          accept: "application/json",
        },
        body: JSON.stringify({
          key: retryKeyRef.current,
          name: name.trim(),
          phone: phone.trim(),
          consent: "yes",
          pet: petName.trim() || selection.pet,
          animal: selection.pet,
          date: selection.day.iso,
          time: apiTime,
          message: notes,
        }),
      });

      const payload = (await response.json().catch(() => null)) as {
        reference?: string;
        field?: string;
      } | null;

      if (!response.ok || !payload?.reference) {
        if (response.status === 429) {
          setServerError(
            "Too many requests right now. Please wait a few minutes and try again."
          );
        } else if (payload?.field === "phone") {
          setServerError("Please enter a valid 10-digit mobile number.");
          phoneInputRef.current?.focus();
        } else if (payload?.field === "date" || payload?.field === "time") {
          setServerError(
            "That date or time is no longer available. Please pick another slot."
          );
        } else {
          setServerError(
            "We could not send your request right now. Please try again."
          );
        }
        return;
      }

      setConfirmedRef(payload.reference);
    } catch {
      setServerError(
        "Network error while sending your request. Please check your connection and retry."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleAddToCalendar = () => {
    if (!confirmedRef) return;
    const ics = buildIcsContent(
      selection,
      petName.trim() || selection.pet,
      confirmedRef
    );
    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `tenderpaws-visit-${selection.day.iso}.ics`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  if (!open) return null;

  return (
    <div
      ref={backdropRef}
      className="book-sheet-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) requestClose();
      }}
    >
      <div
        ref={sheetRef}
        className="book-sheet"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
      >
        <div className="book-sheet-handle" aria-hidden="true" />

        {!confirmedRef ? (
          <form onSubmit={handleSubmit} noValidate className="book-sheet-form">
            <div className="book-sheet-summary-wrap" data-sheet-stagger>
              <span className="book-summary-pill">
                <picture>
                  <source srcSet={avatar.webp} type="image/webp" />
                  <img
                    src={avatar.png}
                    alt=""
                    aria-hidden="true"
                    width={24}
                    height={24}
                    className="book-summary-avatar"
                  />
                </picture>
                <span>{summaryText}</span>
              </span>
            </div>

            <div className="book-sheet-head" data-sheet-stagger>
              <h2 id={titleId} className="book-sheet-title">
                Almost done
              </h2>
              <p className="book-sheet-subtitle">
                With <strong>{selection.doctor.name}</strong> · Enter your
                details to confirm your visit.
              </p>
            </div>

            <div className="book-sheet-fields">
              <div className="book-field" data-sheet-stagger>
                <label htmlFor="book-your-name" className="book-label">
                  Your name
                </label>
                <Input
                  ref={nameInputRef}
                  id="book-your-name"
                  name="name"
                  autoComplete="name"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  onBlur={() => setTouched((prev) => ({ ...prev, name: true }))}
                  aria-invalid={nameError ? "true" : "false"}
                  aria-describedby={nameError ? nameErrorId : undefined}
                />
                {nameError && (
                  <p id={nameErrorId} className="book-field-error" role="alert">
                    {nameError}
                  </p>
                )}
              </div>

              <div className="book-field" data-sheet-stagger>
                <label htmlFor="book-phone" className="book-label">
                  Phone number
                </label>
                <Input
                  ref={phoneInputRef}
                  id="book-phone"
                  name="phone"
                  type="tel"
                  inputMode="numeric"
                  autoComplete="tel"
                  maxLength={13}
                  placeholder="9876543210"
                  required
                  value={phone}
                  onChange={(e) => setPhone(sanitizePhoneInput(e.target.value))}
                  onBlur={() =>
                    setTouched((prev) => ({ ...prev, phone: true }))
                  }
                  aria-invalid={phoneError ? "true" : "false"}
                  aria-describedby={phoneError ? phoneErrorId : undefined}
                />
                {phoneError && (
                  <p id={phoneErrorId} className="book-field-error" role="alert">
                    {phoneError}
                  </p>
                )}
              </div>

              <div className="book-field" data-sheet-stagger>
                <label htmlFor="book-pet-name" className="book-label">
                  Pet name (optional)
                </label>
                <Input
                  id="book-pet-name"
                  name="petName"
                  value={petName}
                  onChange={(e) => setPetName(e.target.value)}
                />
              </div>
            </div>

            {serverError && (
              <p className="book-server-error" role="alert">
                {serverError}
              </p>
            )}

            <div className="book-sheet-cta-wrap" data-sheet-stagger>
              <Button
                type="submit"
                size="lg"
                disabled={submitting}
                className="book-sheet-submit"
              >
                {submitting ? "Booking..." : "Complete Booking"}
                {!submitting && <span aria-hidden="true">→</span>}
              </Button>
              <p className="book-trust-caption">
                No account needed · Free cancellation
              </p>
            </div>
          </form>
        ) : (
          <div ref={successRef} className="book-success" role="status">
            <div className="book-success-art" data-success-badge>
              <picture>
                <source
                  srcSet="/tenderpaws-assets/scenes/booking-confirmed.webp"
                  type="image/webp"
                />
                <img
                  src="/tenderpaws-assets/scenes/booking-confirmed.png"
                  alt=""
                  aria-hidden="true"
                  width={220}
                  height={196}
                  decoding="async"
                />
              </picture>
            </div>

            <h2 id={titleId} className="book-sheet-title" data-success-item>
              You&apos;re all set!
            </h2>

            <p className="book-sheet-subtitle" data-success-item>
              We&apos;ve received your visit request for{" "}
              <strong>{petName.trim() || selection.pet}</strong> with{" "}
              <strong>{selection.doctor.name}</strong> and our clinic team will
              reach out to confirm.
            </p>

            <div className="book-sheet-summary-wrap" data-success-item>
              <span className="book-summary-pill">
                <picture>
                  <source srcSet={avatar.webp} type="image/webp" />
                  <img
                    src={avatar.png}
                    alt=""
                    aria-hidden="true"
                    width={24}
                    height={24}
                    className="book-summary-avatar"
                  />
                </picture>
                <span>{summaryText}</span>
              </span>
            </div>

            <p className="book-success-ref" data-success-item>
              Ref: <code>{confirmedRef}</code>
            </p>

            <div className="book-success-actions" data-success-item>
              <Button
                type="button"
                variant="secondary"
                size="lg"
                onClick={handleAddToCalendar}
                className="book-success-btn"
              >
                <CalendarPlus size={18} strokeWidth={2} aria-hidden="true" />
                <span>Add to Calendar</span>
              </Button>
              <Button
                type="button"
                variant="primary"
                size="lg"
                onClick={requestClose}
                className="book-success-btn"
              >
                Done
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
