"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { PawPrint, ShoppingBag, X } from "lucide-react";
import { TenderPawsGlassNav } from "@/components/ui/tenderpaws-glass-nav";
import { BotanicalSprig } from "@/components/welcome/WelcomeDecor";

type SheetKind = "shop" | "adopt" | null;

export function ClinicBottomNav({ locale }: { locale: string }) {
  const router = useRouter();
  const as = locale === "as";
  const [sheet, setSheet] = useState<SheetKind>(null);
  const [lastKind, setLastKind] = useState<"shop" | "adopt">("shop");
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  const closeSheet = useCallback(() => {
    const dialog = dialogRef.current;
    if (dialog?.open) {
      dialog.close();
    } else {
      setSheet(null);
    }
  }, []);

  const handleDialogClose = useCallback(() => {
    if (dialogRef.current) dialogRef.current.returnValue = "";
    setSheet(null);
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (sheet !== null) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [sheet]);

  const activeIndex = sheet === "shop" ? 0 : sheet === "adopt" ? 2 : 1;

  const handleChange = (index: number) => {
    if (index === 0) {
      setLastKind("shop");
      setSheet("shop");
      return;
    }
    if (index === 2) {
      setLastKind("adopt");
      setSheet("adopt");
      return;
    }
    closeSheet();
    router.push("/book");
  };

  const labels: [string, string, string] = as
    ? ["দোকান", "বুক কৰক", "দত্তক"]
    : ["Shop", "Book", "Adopt"];

  const currentKind = sheet ?? lastKind;
  const copy =
    currentKind === "shop"
      ? {
          icon: <ShoppingBag size={16} strokeWidth={2} aria-hidden="true" />,
          eyebrow: as ? "শীঘ্ৰে আহি আছে" : "Coming Soon",
          title: as ? "টেণ্ডাৰপজ পেট শ্বপ" : "TenderPaws Pet Shop",
          body: as
            ? "চিকিৎসকৰ পৰামৰ্শ মতে খাদ্য আৰু যত্নৰ সামগ্ৰী অতি শীঘ্ৰে ইয়াত উপলব্ধ হ’ব। বৰ্তমানৰ বাবে ক্লিনিকত যোগাযোগ কৰক।"
            : "Vet-curated food, supplements, and everyday pet essentials are on the way. In the meantime, our clinic team is happy to guide you in person.",
          cta: as ? "সাক্ষাতৰ অনুৰোধ কৰক" : "Book a Clinic Visit",
          artWebp: "/tenderpaws-assets/scenes/kitten-basket.webp",
          artPng: "/tenderpaws-assets/scenes/kitten-basket.png",
          artW: 394,
          artH: 481,
        }
      : {
          icon: <PawPrint size={16} strokeWidth={2} aria-hidden="true" />,
          eyebrow: as ? "শীঘ্ৰে আহি আছে" : "Coming Soon",
          title: as ? "টেণ্ডাৰপজ দত্তক কেন্দ্ৰ" : "TenderPaws Adoption",
          body: as
            ? "স্থানীয়ভাৱে যাচনি কৰা পোহনীয়া জন্তুৰ দত্তক তালিকা অতি শীঘ্ৰে মুকলি কৰা হ’ব। আমি কোনো ভুৱা তালিকা প্ৰকাশ নকৰোঁ।"
            : "Verified local adoption profiles will be shared here as soon as our shelter partner onboarding completes. We only publish real, checked listings.",
          cta: as ? "সাক্ষাতৰ অনুৰোধ কৰক" : "Book a Clinic Visit",
          artWebp: "/tenderpaws-assets/scenes/duo-wreath.webp",
          artPng: "/tenderpaws-assets/scenes/duo-wreath.png",
          artW: 720,
          artH: 586,
        };

  return (
    <>
      <TenderPawsGlassNav
        labels={labels}
        activeIndex={activeIndex}
        onChange={handleChange}
        ariaLabel={
          as ? "টেণ্ডাৰপজ ক্ষিপ্ৰ নেভিগেচন" : "TenderPaws quick navigation"
        }
      />

      <dialog
        ref={dialogRef}
        className="coming-soon-dialog"
        aria-labelledby={titleId}
        onClose={handleDialogClose}
      >
        {sheet !== null && (
          <div className="coming-soon-shell">
            <BotanicalSprig className="coming-soon-botanical coming-soon-botanical-l" />
            <BotanicalSprig
              className="coming-soon-botanical coming-soon-botanical-r"
              mirrored
            />

            <header className="coming-soon-topbar">
              <span className="coming-soon-brand">
                <PawPrint size={20} strokeWidth={2.1} aria-hidden="true" />
                <span>TenderPaws</span>
              </span>
              <button
                type="button"
                autoFocus
                className="coming-soon-close"
                onClick={closeSheet}
                aria-label={as ? "বন্ধ কৰক" : "Close"}
              >
                <X size={20} strokeWidth={2} aria-hidden="true" />
              </button>
            </header>

            <div className="coming-soon-main">
              <p className="coming-soon-pill">
                <span aria-hidden="true">{copy.icon}</span>
                <span>{copy.eyebrow}</span>
              </p>

              <h1 id={titleId} className="coming-soon-title">
                {copy.title}
              </h1>

              <p className="coming-soon-desc">{copy.body}</p>

              <div className="coming-soon-art" aria-hidden="true">
                <picture>
                  <source srcSet={copy.artWebp} type="image/webp" />
                  <img
                    src={copy.artPng}
                    width={copy.artW}
                    height={copy.artH}
                    decoding="async"
                    alt=""
                  />
                </picture>
              </div>

              <div className="coming-soon-actions">
                <Link
                  href="/book"
                  className="coming-soon-cta"
                  onClick={closeSheet}
                >
                  {copy.cta} <span aria-hidden="true">→</span>
                </Link>
                <button
                  type="button"
                  className="coming-soon-back"
                  onClick={closeSheet}
                >
                  {as ? "ক্লিনিকলৈ ঘূৰি যাওক" : "Back to Clinic"}
                </button>
              </div>
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}
