import Image from "next/image"
import Link from "next/link"
import {cache} from "react"
import {notFound,redirect} from "next/navigation"
import {randomUUID} from "node:crypto"
import type {Metadata} from "next"
import {displayPhone,labels,locales,origin,phone} from "@/lib/clinic"
import {hours,hoursLabel,published} from "@/lib/data"
import {RequestForm} from "@/app/request-form"
import {HeroSection} from "@/components/public/HeroSection"
import {SiteFooter} from "@/components/layout/SiteFooter"
import {FaqAccordion} from "@/components/public/FaqAccordion"
import {ClinicLocationCard} from "@/components/public/ClinicLocationCard"
import {ContentCard} from "@/components/public/ContentCard"
import {SectionEmptyState} from "@/components/public/SectionEmptyState"

type Params={params:Promise<{locale:string,path?:string[]}>}
const readEntries=cache(published)

async function pageData(params:Params["params"]){
  const {locale,path=[]}=await params
  const [section="",slug]=path
  if(!locales.includes(locale)||path.length>2||section&&!Object.hasOwn(labels,section))notFound()
  const entries=await readEntries(locale)
  const entry=entries.find(e=>e.section===section&&e.slug===slug)
  if(slug&&!entry)notFound()
  return {locale,section,entry,entries,as:locale==="as",url:"/"+[locale,...path].join("/")}
}

export async function generateMetadata({params}:Params):Promise<Metadata>{
  const {section,entry,entries,as,url}=await pageData(params)
  const empty=["services","doctors","journal","gallery","stories"].includes(section)&&!entries.some(e=>e.section===section)
  const title=(entry?.title||labels[section]?.[as?1:0]||"Veterinary care at Zoo Road Tiniali")+" | TenderPaws Vet Clinic, Guwahati"
  const description=entry?.body.slice(0,150)||(as?"গুৱাহাটীৰ জু ৰোড তিনিআলিত টেণ্ডাৰপজ পশু চিকিৎসালয়।":"Visit TenderPaws Vet Clinic near Zoo Road Tiniali, Guwahati. Call "+displayPhone+" for enquiries.")
  const languages=Object.fromEntries(locales.map(l=>[l,url.replace(/^\/[^/]+/,"/"+l)]))
  return {title,description,alternates:{canonical:url,languages:entry?undefined:languages},openGraph:{title,description,url,images:["/hero-1280.webp"]},robots:{index:process.env.PUBLIC_INDEXING==="true"&&!empty,follow:true}}
}

export default async function PublicPage({params}:Params){
  const {locale,section,entry,entries,as}=await pageData(params)
  if(section==="appointments")redirect("/book")
  const t=(en:string,assamese:string)=>as?assamese:en
  const title=(s:string)=>labels[s][as?1:0]
  const base="/"+locale
  const hoursText=hoursLabel(await hours(),as)
  const callLink=<a className="btn secondary" href={"tel:"+phone}>{t("Call clinic","ফোন কৰক")}</a>
  const bookBtn=<Link className="btn" href="/book">{title("appointments")} <span aria-hidden>↗</span></Link>

  const listing=(s:string,headingLevel:"h2"|"h3")=>{
    const items=entries.filter(e=>e.section===s)
    if(!items.length)return null
    return <div className="card-grid">{items.map(e=><ContentCard key={e.id} entry={e} href={base+"/"+s+"/"+e.slug} headingLevel={headingLevel}/>)}</div>
  }

  const content:Record<string,React.ReactNode>={
    about:<div className="grid2">
      <div className="prose stack">
        <p>{t("TenderPaws Vet Clinic is a neighbourhood veterinary practice at Zoo Road Tiniali in Guwahati. For a visit, send your preferred time and reception will call you back.","গুৱাহাটীৰ জু ৰোড তিনিআলিত টেণ্ডাৰপজ পশু চিকিৎসালয় অৱস্থিত। সাক্ষাতৰ বাবে পছন্দৰ সময় জনাওক। আমি আপোনালৈ ফোন কৰিম।")}</p>
        <div className="actions">
          {bookBtn}
          <a className="btn secondary" href={base+"/doctors"}>{title("doctors")}</a>
          <a className="btn secondary" href={base+"/services"}>{title("services")}</a>
        </div>
        <div className="links">
          <a className="inline-link" href={base+"/gallery"}>{title("gallery")}</a>
          <a className="inline-link" href={base+"/stories"}>{title("stories")}</a>
        </div>
      </div>
      <ClinicLocationCard locale={locale} hoursText={hoursText}/>
    </div>,
    faq:<FaqAccordion as={as} hoursText={hoursText} constrained/>,
    privacy:<div className="prose stack">
      <p>{t("We use your name, phone number and enquiry to respond to you. For visit requests we also collect your pet’s name, animal type and preferred time. Please leave medical records and sensitive personal information out of the message.","আপোনাৰ অনুৰোধৰ উত্তৰ দিবলৈ আমি আপোনাৰ নাম, ফোন নম্বৰ আৰু অনুৰোধৰ তথ্য ব্যৱহাৰ কৰোঁ। সাক্ষাতৰ বাবে পোহনীয়া জন্তুৰ নাম, প্ৰকাৰ আৰু পছন্দৰ সময় লওঁ। সংবেদনশীল তথ্য নিদিব।")}</p>
      <p>{t("Authorized staff can access requests. To correct or request deletion of your information, contact reception.","অনুমোদিত কৰ্মচাৰীয়ে অনুৰোধসমূহ চাব পাৰে। তথ্য সংশোধন বা আঁতৰাবলৈ ক্লিনিকলৈ ফোন কৰক।")}</p>
      <div className="actions">{callLink}{bookBtn}</div>
    </div>,
    terms:<div className="prose stack">
      <p>{t("Visit requests are subject to confirmation by reception. For urgent concerns, call directly. Website information is general and cannot replace an examination by a veterinarian.","সাক্ষাৎ ক্লিনিকৰ ফোনযোগে নিশ্চিত কৰা হ’ব। জৰুৰী প্ৰয়োজনত পোনপটীয়াকৈ ফোন কৰক। ৱেবছাইটৰ তথ্য চিকিৎসকৰ পৰীক্ষাৰ বিকল্প নহয়।")}</p>
      <div className="actions">{callLink}{bookBtn}</div>
    </div>,
    contact:<div className="grid2">
      <RequestForm kind="contact" as={as} keyId={randomUUID()} services={[]} hoursText={hoursText}/>
      <ClinicLocationCard locale={locale} hoursText={hoursText} showBookCta/>
    </div>
  }

  const schema={"@context":"https://schema.org","@type":"VeterinaryCare",name:"TenderPaws Vet Clinic",url:origin+base,telephone:phone,address:{"@type":"PostalAddress",streetAddress:"House No. 20, R.G. Baruah Road, Hriday Ranjan Path, Zoo Road Tiniali",addressLocality:"Guwahati",addressRegion:"Assam",postalCode:"781003",addressCountry:"IN"}}
  const hasEntries=entries.some(e=>e.section===section)
  const showBottomBook=!["appointments","contact","about","privacy","terms"].includes(section)&&(!!entry||hasEntries||section==="faq")

  return <>
    <main id="main" tabIndex={-1}>
      {!section?<>
        <HeroSection locale={locale} hoursText={hoursText}/>
        <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(schema).replace(/</g,"\\u003c")}}/>
      </>:<section className="wrap page">
        <p className="eyebrow">TenderPaws · Guwahati</p>
        <h1>{entry?.title||title(section)}</h1>
        {entry?<article className="prose stack">
          {entry.has_image&&<Image unoptimized className="card-img" width="800" height="600" src={"/api/media/"+entry.id} alt={entry.alt_text}/>}
          <p>{entry.body}</p>
          <p><a className="inline-link" href={base+"/"+section}>← {title(section)}</a></p>
        </article>:<>
          {content[section]}
          {listing(section,"h2")}
          {!content[section]&&!hasEntries&&<SectionEmptyState section={section} locale={locale}/>}
        </>}
        {showBottomBook&&<div className="actions section-spacer">{bookBtn}</div>}
      </section>}
    </main>
    {section&&<SiteFooter locale={locale}/>}
  </>
}
