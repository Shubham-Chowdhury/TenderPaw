"use client"
import {useEffect,useRef,useState,type FormEvent} from "react"

export function RequestForm({kind,as,keyId,services}:{kind:"contact"|"appointment",as:boolean,keyId:string,services:string[]}){
  const [pending,setPending]=useState(false)
  const [status,setStatus]=useState("")
  const [receipt,setReceipt]=useState("")
  const [invalid,setInvalid]=useState("")
  const confirmation=useRef<HTMLDivElement>(null)
  useEffect(()=>{if(receipt)confirmation.current?.focus()},[receipt])
  const validation=(field:string)=>invalid===field?{"aria-invalid":true,"aria-describedby":"request-error"}:{}
  const t=(en:string,assamese:string)=>as?assamese:en
  const visit=kind==="appointment"
  const endpoint="/api/"+(visit?"appointments":"contact")
  async function submit(event:FormEvent<HTMLFormElement>){
    event.preventDefault()
    if(pending)return
    const form=event.currentTarget
    setPending(true)
    setStatus("")
    setInvalid("")
    try{
      const response=await fetch(endpoint,{method:"POST",headers:{Accept:"application/json"},body:new FormData(form)})
      const data=await response.json()
      if(response.ok){setReceipt(data.reference);return}
      setStatus(response.status===429?t("Please wait before trying again.","পুনৰ চেষ্টা কৰাৰ আগতে অপেক্ষা কৰক।"):data.field==="time"||data.field==="date"?t("Choose a future time during opening hours, within 90 days.","আগন্তুক ৯০ দিনৰ ভিতৰত ক্লিনিক খোলা সময় বাছক।"):t("Check the details or call reception.","তথ্য পৰীক্ষা কৰক বা ফোন কৰক।"))
      if(data.field==="phone")setStatus(t("Enter a valid Indian mobile number with 10 digits.","১০ সংখ্যাৰ বৈধ ভাৰতীয় ম’বাইল নম্বৰ দিয়ক।"))
      if(typeof data.field==="string"){
        const control=form.elements.namedItem(data.field)
        if(control instanceof HTMLElement){
          setInvalid(data.field)
          control.focus()
        }
      }
    }catch{setStatus(t("Connection interrupted. Try again or call the clinic.","সংযোগ বিচ্ছিন্ন হৈছে। পুনৰ চেষ্টা কৰক বা ফোন কৰক।"))}
    finally{setPending(false)}
  }
  if(receipt)return <div className="card" role="status" ref={confirmation} tabIndex={-1}><h2>{t("Request received","অনুৰোধ পোৱা গৈছে")}</h2><p>{visit?t("Please wait for reception to call and confirm your visit.","সাক্ষাৎ নিশ্চিত কৰিবলৈ আমাৰ ফোনলৈ অপেক্ষা কৰক।"):t("Reception will review your enquiry.","আমি আপোনাৰ অনুৰোধ চাম।")}</p><p>{receipt}</p></div>
  return <form method="post" action={endpoint} onSubmit={submit}>
    <p>{visit?t("Reception will call to confirm your visit.","সাক্ষাৎ নিশ্চিত কৰিবলৈ আমি ফোন কৰিম।"):t("Send a question to reception.","ক্লিনিকলৈ প্ৰশ্ন পঠাওক।")}</p>
    <input type="hidden" name="key" value={keyId}/>
    <input type="hidden" name="locale" value={as?"as":"en"}/>
    <div hidden><input name="website" tabIndex={-1} autoComplete="off"/></div>
    <label>{t("Your name","আপোনাৰ নাম")}<input name="name" {...validation("name")} autoComplete="name" required maxLength={80}/></label>
    <label>{t("Phone number","ফোন নম্বৰ")}<input name="phone" {...validation("phone")} type="tel" autoComplete="tel" required maxLength={28}/></label>
    {visit&&<>
      <div className="fields"><label>{t("Pet’s name","পোহনীয়া জন্তুৰ নাম")}<input name="pet" {...validation("pet")} required maxLength={80}/></label>
      <label>{t("Animal type","জন্তুৰ প্ৰকাৰ")}<select name="animal" {...validation("animal")} required defaultValue=""><option value="">{t("Choose","বাছক")}</option><option>{t("Dog","কুকুৰ")}</option><option>{t("Cat","মেকুৰী")}</option><option>{t("Other","অন্য")}</option></select></label></div>
      <label>{t("Reason for visit","সাক্ষাতৰ কাৰণ")}<select name="service" {...validation("service")}><option value="">{t("General enquiry","সাধাৰণ অনুসন্ধান")}</option>{services.map(s=><option key={s}>{s}</option>)}</select></label>
      <div className="fields"><label>{t("Preferred date","পছন্দৰ তাৰিখ")}<input type="date" name="date" {...validation("date")} required/></label>
      <label>{t("Preferred time (IST)","পছন্দৰ সময় (IST)")}<input type="time" name="time" {...validation("time")} required/></label></div>
    </>}
    <p>{t("Please leave medical records and sensitive details out of your message.","বাৰ্তাত চিকিৎসাৰ নথি বা সংবেদনশীল তথ্য নিদিব।")}</p>
    <label>{t("Message","বাৰ্তা")}{visit&&t(" (optional)"," (ঐচ্ছিক)")}<textarea name="message" {...validation("message")} maxLength={500} required={!visit}/></label>
    <label className="consent"><input name="consent" {...validation("consent")} type="checkbox" required value="yes"/>{t("Contact me about this request","এই অনুৰোধৰ বিষয়ে মোৰ সৈতে যোগাযোগ কৰক")}</label>
    <a href={as?"/as/privacy":"/en/privacy"}>{t("Privacy notice","গোপনীয়তা")}</a>
    {status&&<p id="request-error" className="error" role="alert">{status}</p>}
    <button disabled={pending}>{pending?t("Sending…","পঠোৱা হৈছে…"):t("Send request","অনুৰোধ পঠাওক")}</button>
  </form>
}
