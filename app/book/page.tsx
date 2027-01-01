import type { Metadata } from "next";
import { BookingFlow } from "@/components/booking/BookingFlow";
import { VISIT_REASONS, type VisitReason } from "@/components/booking/types";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Book a Visit · TenderPaws Vet Clinic",
  description:
    "Quick tap-to-book veterinary visit request at TenderPaws Vet Clinic, Guwahati. No account needed.",
};

function getIstNow(): { todayIso: string; nowMinutesIst: number } {
  const now = new Date();
  const istMs = now.getTime() + 5.5 * 60 * 60 * 1000;
  const istDate = new Date(istMs);
  const todayIso = istDate.toISOString().slice(0, 10);
  const nowMinutesIst =
    istDate.getUTCHours() * 60 + istDate.getUTCMinutes();
  return { todayIso, nowMinutesIst };
}

function parseReason(value?: string): VisitReason | undefined {
  if (!value) return undefined;
  return VISIT_REASONS.find((item) => item === value);
}

export default async function BookPage({
  searchParams,
}: {
  searchParams: Promise<{ reason?: string }>;
}) {
  const { reason } = await searchParams;
  const { todayIso, nowMinutesIst } = getIstNow();
  return (
    <BookingFlow
      todayIso={todayIso}
      nowMinutesIst={nowMinutesIst}
      initialReason={parseReason(reason)}
    />
  );
}
