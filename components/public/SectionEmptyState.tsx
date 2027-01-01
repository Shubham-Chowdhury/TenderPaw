import Link from "next/link"
import {labels,phone} from "@/lib/clinic"

const SECTION_ART: Record<string, {webp: string; png: string; w: number; h: number}> = {
  services: {webp: "/tenderpaws-assets/scenes/puppy-shield.webp", png: "/tenderpaws-assets/scenes/puppy-shield.png", w: 430, h: 523},
  doctors: {webp: "/tenderpaws-assets/scenes/vet-checkup.webp", png: "/tenderpaws-assets/scenes/vet-checkup.png", w: 920, h: 679},
  journal: {webp: "/tenderpaws-assets/scenes/puppy-folder.webp", png: "/tenderpaws-assets/scenes/puppy-folder.png", w: 453, h: 478},
  gallery: {webp: "/tenderpaws-assets/scenes/paw-plaque.webp", png: "/tenderpaws-assets/scenes/paw-plaque.png", w: 311, h: 560},
  stories: {webp: "/tenderpaws-assets/scenes/duo-wreath.webp", png: "/tenderpaws-assets/scenes/duo-wreath.png", w: 720, h: 586},
}

const FALLBACK_ART = {webp: "/tenderpaws-assets/states/puppy-waiting.webp", png: "/tenderpaws-assets/states/puppy-waiting.png", w: 489, h: 560}

export function SectionEmptyState({section,locale}:{section:string,locale:string}){
  const as=locale==="as"
  const t=(en:string,assamese:string)=>as?assamese:en

  const copy:Record<string,string>={
    services:t("Our full veterinary services guide is currently being updated by our clinic team. Call reception to ask about consultations, vaccinations or procedures.","আমাৰ সম্পূৰ্ণ পশু চিকিৎসা সেৱাৰ তালিকা শীঘ্ৰেই প্ৰকাশ কৰা হ’ব। অধিক তথ্যৰ বাবে ক্লিনিকলৈ ফোন কৰক।"),
    doctors:t("Verified profiles for our veterinary doctors are being prepared. Call reception to check doctor availability before your visit.","আমাৰ চিকিৎসকসকলৰ পৰিচয় শীঘ্ৰেই ইয়াত উপলব্ধ হ’ব। সাক্ষাতৰ আগতে ক্লিনিকলৈ ফোন কৰক।"),
    journal:t("Pet care guides reviewed by our veterinarians will be published here soon.","আমাৰ চিকিৎসকৰ দ্বাৰা অনুমোদিত পোহনীয়া জন্তুৰ যত্নৰ প্ৰবন্ধ শীঘ্ৰেই প্ৰকাশ পাব।"),
    gallery:t("Clinic photographs and moments with our patients will be shared here soon.","ক্লিনিকৰ ছবি শীঘ্ৰেই ইয়াত প্ৰকাশ কৰা হ’ব।"),
    stories:t("Verified patient recovery stories will be published here once approved by pet parents.","ৰোগীৰ কাহিনী শীঘ্ৰেই ইয়াত প্ৰকাশ কৰা হ’ব।")
  }

  const art=SECTION_ART[section]||FALLBACK_ART

  return <div className="empty-card stack">
    <div className="empty-card-art" aria-hidden="true">
      <picture>
        <source srcSet={art.webp} type="image/webp"/>
        <img src={art.png} alt="" width={art.w} height={art.h} loading="lazy" decoding="async"/>
      </picture>
    </div>
    <p>{copy[section]||t("For more information, please call reception.","অধিক তথ্যৰ বাবে ক্লিনিকলৈ ফোন কৰক।")}</p>
    <div className="actions">
      <Link className="btn" href="/book">{labels.appointments[as?1:0]} <span aria-hidden>↗</span></Link>
      <a className="btn secondary" href={"tel:"+phone}>{t("Call clinic","ফোন কৰক")}</a>
    </div>
  </div>
}
