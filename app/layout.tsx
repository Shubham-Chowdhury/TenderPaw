import "./globals.css"
import {headers} from "next/headers"
import {origin} from "@/lib/clinic"
import {MotionProvider} from "@/components/motion"
export const metadata={metadataBase:new URL(origin),title:"TenderPaws Vet Clinic · Guwahati",description:"Visit TenderPaws Vet Clinic at Zoo Road Tiniali, Guwahati. Call the clinic, get directions or request a visit."}
export default async function Layout({children}:{children:React.ReactNode}){
  const locale=(await headers()).get("x-locale")||"en"
  return <html lang={locale}><body><MotionProvider>{children}</MotionProvider></body></html>
}
