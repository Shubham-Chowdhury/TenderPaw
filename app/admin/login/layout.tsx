import type {Metadata} from "next"
import type {ReactNode} from "react"

export const metadata:Metadata={
  title:"Staff sign in | TenderPaws Vet Clinic",
  robots:{index:false,follow:false}
}

export default function AdminLoginLayout({children}:{children:ReactNode}){
  return <>
    <a className="skip" href="#main">Skip to sign in</a>
    {children}
  </>
}
