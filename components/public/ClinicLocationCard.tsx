import Link from "next/link"
import {address,directions,displayPhone,labels,phone} from "@/lib/clinic"

export function ClinicLocationCard({locale,hoursText,showBookCta}:{locale:string,hoursText:string,showBookCta?:boolean}){
  const as=locale==="as"
  const t=(en:string,assamese:string)=>as?assamese:en

  return <aside className="card warm stack" aria-label={t("Clinic location and hours","ক্লিনিকৰ ঠিকনা আৰু সময়")}>
    <h2>{t("Find us in Guwahati","গুৱাহাটীত আমাৰ ঠিকনা")}</h2>
    <p>{address}</p>
    <p className="muted"><strong>{hoursText}</strong> · <a className="inline-link" href={"tel:"+phone}>{displayPhone}</a></p>
    <div className="actions">
      <a className="btn secondary" href={directions} rel="noopener noreferrer" target="_blank">{t("Directions","পথ চাওক")} <span aria-hidden>↗</span></a>
      <a className="btn secondary" href={"tel:"+phone}>{t("Call clinic","ফোন কৰক")}</a>
      {showBookCta&&<Link className="btn" href="/book">{labels.appointments[as?1:0]} <span aria-hidden>↗</span></Link>}
    </div>
  </aside>
}
