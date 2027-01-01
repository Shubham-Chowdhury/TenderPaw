import {notFound} from "next/navigation"
import type {ReactNode} from "react"
import {locales} from "@/lib/clinic"
import {SiteHeader} from "@/components/layout/SiteHeader"
import {ClinicBottomNav} from "@/components/layout/ClinicBottomNav"

export default async function LocaleLayout({children,params}:{children:ReactNode,params:Promise<{locale:string}>}){
  const {locale}=await params
  if(!locales.includes(locale))notFound()
  return <>
    <SiteHeader locale={locale}/>
    {children}
    <ClinicBottomNav locale={locale}/>
  </>
}
