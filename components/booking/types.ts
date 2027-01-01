export type PetKind = "Dog" | "Cat";

export type VisitReason =
  | "Check-up"
  | "Vaccination"
  | "Diagnostics"
  | "Emergency";

export interface DayOption {
  iso: string;
  weekdayShort: string;
  dayNumber: string;
  monthShort: string;
  isToday: boolean;
  dayIndex: number;
}

export interface TimeSlot {
  id: string;
  label: string;
  time24: string;
  minutesFromMidnight: number;
  available: boolean;
}

export interface DoctorOption {
  id: string;
  name: string;
  role: string;
  initials: string;
}

export interface BookingSelection {
  pet: PetKind;
  reason: VisitReason;
  doctor: DoctorOption;
  day: DayOption;
  slot: TimeSlot;
}

export const DEMO_DOCTORS: DoctorOption[] = [
  {
    id: "dr-ananya-roy",
    name: "Dr. Ananya Roy",
    role: "General & Preventive · Demo",
    initials: "AR",
  },
  {
    id: "dr-rohan-das",
    name: "Dr. Rohan Das",
    role: "Surgery & Diagnostics · Demo",
    initials: "RD",
  },
];

export const PET_AVATARS: Record<PetKind, { webp: string; png: string }> = {
  Dog: {
    webp: "/tenderpaws-assets/characters/dog-avatar.webp",
    png: "/tenderpaws-assets/characters/dog-avatar.png",
  },
  Cat: {
    webp: "/tenderpaws-assets/characters/cat-avatar.webp",
    png: "/tenderpaws-assets/characters/cat-avatar.png",
  },
};

export const VISIT_REASONS: VisitReason[] = [
  "Check-up",
  "Vaccination",
  "Diagnostics",
  "Emergency",
];

export const BASE_TIME_SLOTS: ReadonlyArray<{
  id: string;
  label: string;
  time24: string;
  minutesFromMidnight: number;
}> = [
  { id: "09:30", label: "09:30 AM", time24: "09:30", minutesFromMidnight: 570 },
  { id: "10:30", label: "10:30 AM", time24: "10:30", minutesFromMidnight: 630 },
  { id: "11:30", label: "11:30 AM", time24: "11:30", minutesFromMidnight: 690 },
  { id: "14:00", label: "02:00 PM", time24: "14:00", minutesFromMidnight: 840 },
  { id: "15:30", label: "03:30 PM", time24: "15:30", minutesFromMidnight: 930 },
  { id: "17:00", label: "05:00 PM", time24: "17:00", minutesFromMidnight: 1020 },
];
