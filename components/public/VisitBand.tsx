import Link from "next/link"
import {displayPhone,labels,phone} from "@/lib/clinic"

export function VisitBand({locale}:{locale:string}){
  const as=locale==="as"
  const t=(en:string,assamese:string)=>as?assamese:en

  return <section className="band">
    <div className="wrap band-grid">
      <h2>{t("Planning a visit?","সাক্ষাতৰ কথা ভাবিছে?")}</h2>
      <div>
        <p>{t("Call the clinic or send a request with your preferred time. No account needed — reception will call to confirm your visit.","ক্লিনিকলৈ ফোন কৰক বা পছন্দৰ সময় জনাওক। কোনো একাউণ্টৰ প্ৰয়োজন নাই — সাক্ষাৎ নিশ্চিত কৰিবলৈ আমি ফোন কৰিম।")}</p>
        <div className="band-actions">
          <Link className="btn on-dark" href="/book">{labels.appointments[as?1:0]} <span aria-hidden>↗</span></Link>
          <a className="band-phone" href={"tel:"+phone}>{displayPhone}</a>
        </div>
      </div>
      <div className="band-art" aria-hidden="true">
        <picture>
          <source srcSet="/tenderpaws-assets/scenes/puppy-calendar.webp" type="image/webp"/>
          <img
            src="/tenderpaws-assets/scenes/puppy-calendar.png"
            alt=""
            width={456}
            height={369}
            loading="lazy"
            decoding="async"
          />
        </picture>
      </div>
    </div>
  </section>
}
