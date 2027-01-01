"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/motion/gsap";
import { runResponsiveMotion } from "@/lib/motion/reduced-motion";

interface ServiceItem {
  id: string;
  titleEn: string;
  titleAs: string;
  iconWebp: string;
  iconPng: string;
  href?: string;
  hrefSuffix?: string;
}

const SERVICES: ServiceItem[] = [
  {
    id: "consultation",
    titleEn: "General Consultation",
    titleAs: "সাধাৰণ পৰামৰ্শ",
    iconWebp: "/tenderpaws-assets/icons/general-consultation.webp",
    iconPng: "/tenderpaws-assets/icons/general-consultation.png",
    href: "/book?reason=Check-up",
  },
  {
    id: "vaccination",
    titleEn: "Vaccination",
    titleAs: "টিকাকৰণ",
    iconWebp: "/tenderpaws-assets/icons/vaccination.webp",
    iconPng: "/tenderpaws-assets/icons/vaccination.png",
    href: "/book?reason=Vaccination",
  },
  {
    id: "diagnostics",
    titleEn: "Diagnostics",
    titleAs: "পৰীক্ষা-নিৰীক্ষা",
    iconWebp: "/tenderpaws-assets/icons/diagnostics.webp",
    iconPng: "/tenderpaws-assets/icons/diagnostics.png",
    href: "/book?reason=Diagnostics",
  },
  {
    id: "emergency",
    titleEn: "Emergency Care",
    titleAs: "জৰুৰীকালীন সেৱা",
    iconWebp: "/tenderpaws-assets/icons/emergency-care.webp",
    iconPng: "/tenderpaws-assets/icons/emergency-care.png",
    hrefSuffix: "/contact",
  },
];

export function ClinicServicesSection({ locale }: { locale: string }) {
  const sectionRef = useRef<HTMLElement>(null);
  const as = locale === "as";
  const base = "/" + locale;

  useGSAP(
    () => {
      const root = sectionRef.current;
      if (!root) return;
      const mm = runResponsiveMotion(root, ({ reduceMotion }) => {
        if (reduceMotion) return;
        gsap.from(".clinic-service-card", {
          y: 16,
          opacity: 0,
          duration: 0.52,
          stagger: 0.07,
          ease: "power3.out",
          clearProps: "transform,opacity",
        });
      });
      return () => mm.revert();
    },
    { scope: sectionRef }
  );

  return (
    <section
      ref={sectionRef}
      className="wrap clinic-services-section"
      aria-labelledby="clinic-services-heading"
    >
      <h2 id="clinic-services-heading" className="clinic-services-heading">
        {as
          ? "আপোনাৰ পোহনীয়া জন্তুৰ বাবে কেনেকৈ সহায় কৰিব পাৰোঁ?"
          : "How can we care for your pet?"}
      </h2>

      <div className="clinic-services-grid">
        {SERVICES.map((svc) => (
          <a
            key={svc.id}
            href={svc.href ?? base + (svc.hrefSuffix ?? "")}
            className="clinic-service-card"
          >
            <div className="clinic-service-icon-wrap" aria-hidden="true">
              <picture>
                <source srcSet={svc.iconWebp} type="image/webp" />
                <img
                  src={svc.iconPng}
                  alt=""
                  width={384}
                  height={384}
                  loading="lazy"
                  decoding="async"
                />
              </picture>
            </div>
            <span className="clinic-service-title">
              {as ? svc.titleAs : svc.titleEn}
            </span>
          </a>
        ))}
      </div>
    </section>
  );
}
