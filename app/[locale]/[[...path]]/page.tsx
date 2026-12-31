import Image from "next/image"
import {cache} from "react"
import {MobileMenu} from "@/app/mobile-menu"
import {notFound} from "next/navigation"
import {randomUUID} from "node:crypto"
import {address,phone,displayPhone,directions,origin,labels,locales} from "@/lib/clinic"
import {published,hours,hoursLabel} from "@/lib/data"
import {RequestForm} from "@/app/request-form"
import type {Metadata} from "next"

type Params={params:Promise<{locale:string,path?:string[]}>}
const readEntries=cache(published)
async function pageData(params:Params["params"]){
  const {locale,path=[]}=await params
  const [section="",slug]=path
  if(!locales.includes(locale)||path.length>2||section&&!Object.hasOwn(labels,section)) notFound()
  const entries=await readEntries(locale)
  const entry=entries.find(e=>e.section===section&&e.slug===slug)
  if(slug&&!entry)notFound()
  return {locale,section,entry,entries,as:locale==="as",url:"/"+[locale,...path].join("/")}
}
export async function generateMetadata({params}:Params):Promise<Metadata>{
  const {section,entry,entries,as,url}=await pageData(params)
  const empty=["services","doctors","journal","gallery","stories"].includes(section)&&!entries.some(e=>e.section===section)
  const title=(entry?.title||labels[section]?.[as?1:0]||"Veterinary care at Zoo Road Tiniali")+" | TenderPaws Vet Clinic, Guwahati"
  const description=entry?.body.slice(0,150)|| (as?"গুৱাহাটীৰ জু ৰোড তিনিআলিত টেণ্ডাৰপজ পশু চিকিৎসালয়।":"Visit TenderPaws Vet Clinic near Zoo Road Tiniali, Guwahati. Call "+displayPhone+" for enquiries.")
  const languages=Object.fromEntries(locales.map(l=>[l,url.replace(/^\/[^/]+/,"/"+l)]))
  return {title,description,alternates:{canonical:url,languages:entry?undefined:languages},openGraph:{title,description,url,images:["/hero-1280.webp"]},robots:{index:process.env.PUBLIC_INDEXING==="true"&&!empty,follow:true}}
}
export default async function PublicPage({params}:Params){
  const {locale,section,entry,entries,as,url}=await pageData(params)
  const t=(en:string,assamese:string)=>as?assamese:en
  const title=(s:string)=>labels[s][as?1:0]
  const base="/"+locale
  const links=(items:string[])=>items.map(s=><a href={base+"/"+s} key={s}>{title(s)}</a>)
  const book=<a className="btn" href={base+"/appointments"}>{title("appointments")} <span aria-hidden>↗</span></a>
  const call=<a href={"tel:"+phone}>{t("Call clinic","ফোন কৰক")}</a>
  const map=<a href={directions}>{t("Directions","পথ চাওক")} ↗</a>
  const hoursText=hoursLabel(await hours(),as)
  const brand=<a href={base} className="brand">TenderPaws<small>Vet Clinic</small></a>
  const nav=links(["about","services","journal","contact"])
  const language=locales.length>1&&<a lang={as?"en":"as"} href={entry?"/"+(as?"en":"as"):url.replace(/^\/[^/]+/,as?"/en":"/as")}>{t("অসমীয়া","English")}</a>
  const faq=[
    [t("How do I arrange a visit?","সাক্ষাতৰ বাবে কেনেকৈ অনুৰোধ কৰিম?"),t("Call the clinic or send a request with your preferred time. Reception will call to confirm the visit.","ক্লিনিকলৈ ফোন কৰক বা পছন্দৰ সময় জনাওক। সাক্ষাৎ নিশ্চিত কৰিবলৈ আমি ফোন কৰিম।")],
    [t("Where is the clinic?","ক্লিনিক ক’ত আছে?"),address],
    [t("When can I call?","কেতিয়া ফোন কৰিব পাৰিম?"),hoursText],
    [t("What if I need help urgently?","জৰুৰী সহায়ৰ প্ৰয়োজন হ’লে কি কৰিম?"),t("Call the clinic directly to check availability. Online enquiries are reviewed by reception.","উপলব্ধতা জানিবলৈ পোনপটীয়াকৈ ক্লিনিকলৈ ফোন কৰক।")]
  ]
  const questions=<div>{faq.map(([q,a])=><details className="faq" key={q}><summary>{q}</summary><p>{a}</p></details>)}</div>
  const listing=(s:string)=>entries.filter(e=>e.section===s).map(e=><article className="card" key={e.id}>{e.has_image&&<Image unoptimized loading="lazy" width="640" height="480" src={"/api/media/"+e.id} alt={e.alt_text}/>}{section?<h2><a href={base+"/"+s+"/"+e.slug}>{e.title} ↗</a></h2>:<h3><a href={base+"/"+s+"/"+e.slug}>{e.title} ↗</a></h3>}<p>{e.body.slice(0,150)}</p></article>)
  const location=<div className="stack"><h2>{t("Find us in Guwahati","গুৱাহাটীত আমাৰ ঠিকনা")}</h2><p>{address}</p><p>{hoursText}</p><div className="actions">{map}{call}</div></div>
  const content:Record<string,React.ReactNode>={
    about:<div className="prose"><p>{t("TenderPaws Vet Clinic is a neighbourhood veterinary practice at Zoo Road Tiniali in Guwahati. For a visit, send your preferred time and reception will call you back.","গুৱাহাটীৰ জু ৰোড তিনিআলিত টেণ্ডাৰপজ পশু চিকিৎসালয় অৱস্থিত। সাক্ষাতৰ বাবে পছন্দৰ সময় জনাওক। আমি আপোনালৈ ফোন কৰিম।")}</p>{location}<div className="links">{links(["doctors","gallery","stories"])}</div></div>,
    faq:questions,
    privacy:<div className="prose"><p>{t("We use your name, phone number and enquiry to respond to you. For visit requests we also collect your pet’s name, animal type and preferred time. Please leave medical records and sensitive personal information out of the message.","আপোনাৰ অনুৰোধৰ উত্তৰ দিবলৈ আমি আপোনাৰ নাম, ফোন নম্বৰ আৰু অনুৰোধৰ তথ্য ব্যৱহাৰ কৰোঁ। সাক্ষাতৰ বাবে পোহনীয়া জন্তুৰ নাম, প্ৰকাৰ আৰু পছন্দৰ সময় লওঁ। সংবেদনশীল তথ্য নিদিব।")}</p><p>{t("Authorized staff can access requests. To correct or request deletion of your information, contact reception.","অনুমোদিত কৰ্মচাৰীয়ে অনুৰোধসমূহ চাব পাৰে। তথ্য সংশোধন বা আঁতৰাবলৈ ক্লিনিকলৈ ফোন কৰক।")}</p>{call}</div>,
    terms:<div className="prose"><p>{t("Visit requests are subject to confirmation by reception. For urgent concerns, call directly. Website information is general and cannot replace an examination by a veterinarian.","সাক্ষাৎ ক্লিনিকৰ ফোনযোগে নিশ্চিত কৰা হ’ব। জৰুৰী প্ৰয়োজনত পোনপটীয়াকৈ ফোন কৰক। ৱেবছাইটৰ তথ্য চিকিৎসকৰ পৰীক্ষাৰ বিকল্প নহয়।")}</p>{call}</div>,
    contact:<div className="grid2">{location}<RequestForm kind="contact" as={as} keyId={randomUUID()} services={[]}/></div>,
    appointments:<div className="grid2"><RequestForm kind="appointment" as={as} keyId={randomUUID()} services={entries.filter(e=>e.section==="services").map(e=>e.title)}/>{location}</div>
  }
  const schema={"@context":"https://schema.org","@type":"VeterinaryCare",name:"TenderPaws Vet Clinic",url:origin+base,telephone:phone,address:{"@type":"PostalAddress",streetAddress:"House No. 20, R.G. Baruah Road, Hriday Ranjan Path, Zoo Road Tiniali",addressLocality:"Guwahati",addressRegion:"Assam",postalCode:"781003",addressCountry:"IN"}}
  return <>
    <a className="skip" href="#main">{t("Skip to content","মূল বিষয়লৈ যাওক")}</a>
    <header><div className="wrap">{brand}<nav className="desktop" aria-label={t("Main navigation","মূল নেভিগেচন")}>{nav}</nav><div className="links">{language}<div className="desktop">{book}</div>
      <MobileMenu label={t("Menu","মেনু")}>{nav}{links(["doctors","faq","appointments"])}</MobileMenu></div></div></header>
    <main id="main" tabIndex={-1}>
      {!section?<><section className="wrap hero"><div><p className="eyebrow">{t("Zoo Road Tiniali · Guwahati","জু ৰোড তিনিআলি · গুৱাহাটী")}</p>
        <h1>{as?"মৰমেৰে যত্ন":<>Because they’re <br/>family.</>}</h1>
        <p className="lead">{t("Veterinary care for your pets.","আপোনাৰ পোহনীয়া জন্তুৰ চিকিৎসা আৰু যত্ন।")}</p>
        <p className="hours">{hoursText}</p><div className="actions">{book}{call}{map}</div></div>
        {/* Two pre-encoded WebP assets avoid an image optimizer on the server. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="portrait" src="/hero-1280.webp" srcSet="/hero-640.webp 640w, /hero-960.webp 960w, /hero-1280.webp 1280w" sizes="(min-width:1380px) 695px, (min-width:1024px) 50vw, 90vw" width="1280" height="1024" fetchPriority="high" alt={t("A dog resting its cheek in a hand","হাতৰ ওপৰত মূৰ থোৱা কুকুৰ")}/>
      </section>
      <section className="band"><div className="wrap"><h2>{t("Planning a visit?","সাক্ষাতৰ কথা ভাবিছে?")}</h2><div><p>{faq[0][1]}</p><a href={"tel:"+phone}>{displayPhone}</a></div></div></section>
      <section className="wrap page">{["services","doctors","stories","gallery","journal"].filter(s=>entries.some(e=>e.section===s)).map(s=><div key={s}><h2>{title(s)}</h2>{listing(s)}</div>)}<div className="grid2"><div><h2>{title("faq")}</h2>{questions}</div>{location}</div></section>
      <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(schema).replace(/</g,"\\u003c")}}/>
      </>:<section className="wrap page"><p className="eyebrow">TenderPaws · Guwahati</p><h1>{entry?.title||title(section)}</h1>
        {entry?<article className="prose">{entry.has_image&&<Image unoptimized width="800" height="600" src={"/api/media/"+entry.id} alt={entry.alt_text}/>}<p>{entry.body}</p><a href={base+"/"+section}>{title(section)}</a></article>:<>{content[section]}{listing(section)}
        {!content[section]&&!entries.some(e=>e.section===section)&&<p>{t("For more information, please call reception.","অধিক তথ্যৰ বাবে ক্লিনিকলৈ ফোন কৰক।")} {call}</p>}</>}
        {section!=="appointments"&&<div className="actions mt-8">{book}</div>}</section>}
    </main>
    <footer><div className="wrap footer-grid"><div>{brand}<p>{address}</p><a href={"tel:"+phone}>{displayPhone}</a></div><nav aria-label={t("Clinic information","ক্লিনিকৰ তথ্য")}>{links(["about","doctors","services","stories","gallery","journal"])}</nav><nav aria-label={t("Help and policies","সহায় আৰু নীতি")}>{links(["faq","contact","privacy","terms"])}<a href="https://www.instagram.com/tenderpawsghy/">Instagram ↗</a></nav></div></footer>
  </>
}
