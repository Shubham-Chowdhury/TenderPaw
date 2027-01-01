import {displayPhone,locales,phone} from "@/lib/clinic"
import {notFound} from "next/navigation"
import type {Metadata} from "next"

export const metadata:Metadata={
  title:"Request received | TenderPaws Vet Clinic, Guwahati",
  robots:{index:false,follow:false}
}

export default async function Received({params}:{params:Promise<{locale:string}>}){
  const {locale}=await params
  if(!locales.includes(locale))notFound()
  const as=locale==="as"
  const t=(en:string,assamese:string)=>as?assamese:en

  return <main id="main" tabIndex={-1} className="wrap page">
    <div className="card elevated stack received-card" role="status">
      <div className="booking-receipt-art">
        <picture>
          <source srcSet="/tenderpaws-assets/scenes/booking-confirmed.webp" type="image/webp"/>
          <img
            src="/tenderpaws-assets/scenes/booking-confirmed.png"
            alt=""
            aria-hidden="true"
            width={200}
            height={178}
            decoding="async"
          />
        </picture>
      </div>
      <p className="eyebrow">TenderPaws · Guwahati</p>
      <h1>{t("Request received","অনুৰোধ পোৱা গৈছে")}</h1>
      <p>{t("Reception will review your request. Please wait for a call to confirm any visit.","আমাৰ ফোনলৈ অপেক্ষা কৰক। সাক্ষাৎ নিশ্চিত কৰিবলৈ ক্লিনিকৰ পৰা ফোন কৰা হ’ব।")}</p>
      <div className="actions">
        <a className="btn" href={"/"+locale}>{t("Back to TenderPaws","মূল পৃষ্ঠালৈ যাওক")}</a>
        <a className="btn secondary" href={"tel:"+phone}>{displayPhone}</a>
      </div>
    </div>
  </main>
}
