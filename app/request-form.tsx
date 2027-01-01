"use client"
import {useEffect,useRef,useState,type FormEvent} from "react"

function istDateOffset(days:number){
  const now=new Date(Date.now()+days*86400000)
  return new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Kolkata",year:"numeric",month:"2-digit",day:"2-digit"}).format(now)
}

export function RequestForm({kind,as,keyId,services,hoursText}:{kind:"contact"|"appointment",as:boolean,keyId:string,services:string[],hoursText?:string}){
  const [pending,setPending]=useState(false)
  const [status,setStatus]=useState("")
  const [receipt,setReceipt]=useState("")
  const [invalid,setInvalid]=useState("")
  const formRef=useRef<HTMLFormElement>(null)
  const confirmation=useRef<HTMLDivElement>(null)

  useEffect(()=>{formRef.current?.setAttribute("novalidate","")},[])
  useEffect(()=>{if(receipt)confirmation.current?.focus()},[receipt])

  const t=(en:string,assamese:string)=>as?assamese:en
  const visit=kind==="appointment"
  const endpoint="/api/"+(visit?"appointments":"contact")
  const minDate=istDateOffset(0)
  const maxDate=istDateOffset(90)

  const describedBy=(field:string,extra?:string)=>{
    const ids=[extra,invalid===field?"request-error":undefined].filter(Boolean).join(" ")
    return ids||undefined
  }
  const validation=(field:string,extra?:string)=>({
    ...(invalid===field?{"aria-invalid":true as const}:{}),
    ...(describedBy(field,extra)?{"aria-describedby":describedBy(field,extra)}:{})
  })

  async function submit(event:FormEvent<HTMLFormElement>){
    event.preventDefault()
    if(pending)return
    const form=event.currentTarget
    setStatus("")
    setInvalid("")

    if(!form.checkValidity()){
      const firstInvalid=form.querySelector<HTMLElement>("input:invalid, select:invalid, textarea:invalid")
      const fieldName=firstInvalid?.getAttribute("name")||""
      setInvalid(fieldName)
      setStatus(fieldName==="consent"
        ?t("Please confirm we may contact you about this request.","এই অনুৰোধৰ বিষয়ে যোগাযোগ কৰিবলৈ সন্মতি দিয়ক।")
        :t("Please fill in all required details before sending.","অনুৰোধ পঠোৱাৰ আগতে সকলো প্ৰয়োজনীয় তথ্য পূৰণ কৰক।"))
      firstInvalid?.focus()
      return
    }

    setPending(true)
    try{
      const response=await fetch(endpoint,{method:"POST",headers:{Accept:"application/json"},body:new FormData(form)})
      const data=await response.json()
      if(response.ok){setReceipt(data.reference);return}
      setStatus(response.status===429
        ?t("Please wait before trying again.","পুনৰ চেষ্টা কৰাৰ আগতে অপেক্ষা কৰক।")
        :data.field==="time"||data.field==="date"
          ?t("Choose a future time during opening hours, within 90 days.","আগন্তুক ৯০ দিনৰ ভিতৰত ক্লিনিক খোলা সময় বাছক।")
          :t("Check the details or call reception.","তথ্য পৰীক্ষা কৰক বা ফোন কৰক।"))
      if(data.field==="phone")setStatus(t("Enter a valid Indian mobile number with 10 digits.","১০ সংখ্যাৰ বৈধ ভাৰতীয় ম’বাইল নম্বৰ দিয়ক।"))
      if(typeof data.field==="string"){
        const control=form.elements.namedItem(data.field)
        if(control instanceof HTMLElement){
          setInvalid(data.field)
          control.focus()
        }
      }
    }catch{
      setStatus(t("Connection interrupted. Try again or call the clinic.","সংযোগ বিচ্ছিন্ন হৈছে। পুনৰ চেষ্টা কৰক বা ফোন কৰক।"))
    }finally{
      setPending(false)
    }
  }

  if(receipt)return <div className="booking-receipt" role="status" ref={confirmation} tabIndex={-1}>
    <div className="booking-receipt-art">
      <picture>
        <source srcSet="/tenderpaws-assets/scenes/booking-confirmed.webp" type="image/webp"/>
        <img
          src="/tenderpaws-assets/scenes/booking-confirmed.png"
          alt=""
          aria-hidden="true"
          width={190}
          height={169}
          decoding="async"
        />
      </picture>
    </div>
    <h2>{t("Request received","অনুৰোধ পোৱা গৈছে")}</h2>
    <p>{visit?t("Please wait for reception to call and confirm your visit.","সাক্ষাৎ নিশ্চিত কৰিবলৈ আমাৰ ফোনলৈ অপেক্ষা কৰক।"):t("Reception will review your enquiry.","আমি আপোনাৰ অনুৰোধ চাম।")}</p>
    <p className="booking-receipt-ref">{t("Reference: ","প্ৰসংগ: ")}<strong>{receipt}</strong></p>
  </div>

  return <form ref={formRef} className="form-card booking-form-card" method="post" action={endpoint} onSubmit={submit}>
    <p className="booking-form-intro">{visit?t("No account needed — share your contact details and preferred time, and reception will call to confirm.","কোনো একাউণ্টৰ প্ৰয়োজন নাই — আপোনাৰ তথ্য আৰু পছন্দৰ সময় জনাওক, সাক্ষাৎ নিশ্চিত কৰিবলৈ আমি ফোন কৰিম।"):t("Send a question to reception and we will call you back.","ক্লিনিকলৈ প্ৰশ্ন পঠাওক।")}</p>
    <input type="hidden" name="key" value={keyId}/>
    <input type="hidden" name="locale" value={as?"as":"en"}/>
    <div hidden aria-hidden="true"><input name="website" tabIndex={-1} autoComplete="off"/></div>

    <fieldset className="form-section">
      <legend className="booking-legend">
        <span className="booking-step-num" aria-hidden="true">01</span>
        <span>{t("Your details","আপোনাৰ তথ্য")}</span>
      </legend>
      <div className="fields">
        <label>{t("Your name","আপোনাৰ নাম")}
          <input name="name" {...validation("name")} autoComplete="name" required maxLength={80}/>
        </label>
        <label>{t("Phone number","ফোন নম্বৰ")}
          <input name="phone" {...validation("phone","phone-hint")} type="tel" autoComplete="tel" required maxLength={28} placeholder="+91 98765 43210"/>
          <span id="phone-hint" className="field-hint">{t("10-digit Indian mobile number","১০ সংখ্যাৰ ভাৰতীয় ম’বাইল নম্বৰ")}</span>
        </label>
      </div>
    </fieldset>

    {visit&&<>
      <hr className="form-divider"/>
      <fieldset className="form-section">
        <legend className="booking-legend">
          <span className="booking-step-num" aria-hidden="true">02</span>
          <span>{t("Pet & visit details","পোহনীয়া জন্তু আৰু সাক্ষাতৰ তথ্য")}</span>
        </legend>
        <div className="fields">
          <label>{t("Pet’s name","পোহনীয়া জন্তুৰ নাম")}
            <input name="pet" {...validation("pet")} required maxLength={80}/>
          </label>
          <label>{t("Animal type","জন্তুৰ প্ৰকাৰ")}
            <select name="animal" {...validation("animal")} required defaultValue="">
              <option value="">{t("Choose","বাছক")}</option>
              <option>{t("Dog","কুকুৰ")}</option>
              <option>{t("Cat","মেকুৰী")}</option>
              <option>{t("Other","অন্য")}</option>
            </select>
          </label>
        </div>
        {services.length>0&&<label>{t("Reason for visit","সাক্ষাতৰ কাৰণ")}
          <select name="service" {...validation("service")}>
            <option value="">{t("General enquiry","সাধাৰণ অনুসন্ধান")}</option>
            {services.map(s=><option key={s}>{s}</option>)}
          </select>
        </label>}
        <div className="fields">
          <label>{t("Preferred date","পছন্দৰ তাৰিখ")}
            <input type="date" name="date" min={minDate} max={maxDate} {...validation("date")} required/>
          </label>
          <label>{t("Preferred time (IST)","পছন্দৰ সময় (IST)")}
            <input type="time" name="time" {...validation("time","time-hint")} required/>
            <span id="time-hint" className="field-hint">{hoursText||t("Clinic hours: 10 AM–8 PM IST","খোলা সময়: পুৱা ১০ বজা – নিশা ৮ বজা")}</span>
          </label>
        </div>
      </fieldset>
    </>}

    <hr className="form-divider"/>
    <fieldset className="form-section">
      <legend className="booking-legend">
        <span className="booking-step-num" aria-hidden="true">{visit?"03":"02"}</span>
        <span>{t("Notes & confirmation","টোকা আৰু নিশ্চিতকৰণ")}</span>
      </legend>
      <label>
        {t("Message","বাৰ্তা")}{visit&&t(" (optional)"," (ঐচ্ছিক)")}
        <textarea name="message" {...validation("message","message-hint")} maxLength={500} required={!visit}/>
        <span id="message-hint" className="field-hint">{t("Please leave medical records and sensitive details out of your message.","বাৰ্তাত চিকিৎসাৰ নথি বা সংবেদনশীল তথ্য নিদিব।")}</span>
      </label>

      <label className="consent">
        <input name="consent" {...validation("consent")} type="checkbox" required value="yes"/>
        <span>{t("Contact me about this request","এই অনুৰোধৰ বিষয়ে মোৰ সৈতে যোগাযোগ কৰক")}</span>
      </label>

      <div>
        <a className="form-link" href={as?"/as/privacy":"/en/privacy"}>{t("Privacy notice","গোপনীয়তা")}</a>
      </div>
    </fieldset>

    {status&&<p id="request-error" className="banner-alert" role="alert">{status}</p>}

    <button className="booking-submit" disabled={pending}>{pending?t("Sending…","পঠোৱা হৈছে…"):t("Send request","অনুৰোধ পঠাওক")}</button>
  </form>
}
