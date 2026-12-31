import {locales,displayPhone,phone} from "@/lib/clinic"
import {notFound} from "next/navigation"
export const metadata={robots:{index:false,follow:false}}
export default async function Received({params}:{params:Promise<{locale:string}>}){
  const {locale}=await params
  if(!locales.includes(locale))notFound()
  return <main className="wrap page"><h1>{locale==="as"?"অনুৰোধ পোৱা গৈছে":"Request received"}</h1><p>{locale==="as"?"আমাৰ ফোনলৈ অপেক্ষা কৰক।":"Reception will review your request. Please wait for a call to confirm any visit."}</p><a href={"tel:"+phone}>{displayPhone}</a><p><a href={"/"+locale}>TenderPaws</a></p></main>
}
