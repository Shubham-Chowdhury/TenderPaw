import {address} from "@/lib/clinic"

export function FaqAccordion({as,hoursText,constrained}:{as:boolean,hoursText:string,constrained?:boolean}){
  const t=(en:string,assamese:string)=>as?assamese:en
  const items=[
    [t("How do I arrange a visit?","সাক্ষাতৰ বাবে কেনেকৈ অনুৰোধ কৰিম?"),t("Call the clinic or send a request with your preferred time. Reception will call to confirm the visit.","ক্লিনিকলৈ ফোন কৰক বা পছন্দৰ সময় জনাওক। সাক্ষাৎ নিশ্চিত কৰিবলৈ আমি ফোন কৰিম।")],
    [t("Where is the clinic?","ক্লিনিক ক’ত আছে?"),address],
    [t("When can I call?","কেতিয়া ফোন কৰিব পাৰিম?"),hoursText],
    [t("What if I need help urgently?","জৰুৰী সহায়ৰ প্ৰয়োজন হ’লে কি কৰিম?"),t("Call the clinic directly to check availability. Online enquiries are reviewed by reception.","উপলব্ধতা জানিবলৈ পোনপটীয়াকৈ ক্লিনিকলৈ ফোন কৰক।")]
  ]

  return <div className={constrained?"faq-list":undefined}>
    {items.map(([q,a])=><details className="faq" key={q}><summary>{q}</summary><p>{a}</p></details>)}
  </div>
}
