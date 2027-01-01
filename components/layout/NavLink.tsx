"use client"
import {usePathname} from "next/navigation"
import type {ReactNode} from "react"

export function NavLink({href,children,className}:{href:string,children:ReactNode,className?:string}){
  const pathname=usePathname()
  const active=pathname===href||pathname.startsWith(href+"/")
  return <a href={href} className={className} aria-current={active?"page":undefined}>{children}</a>
}

export function LanguageSwitcher({as}:{as:boolean}){
  const pathname=usePathname()||"/en"
  const target=pathname.replace(/^\/(en|as)(?=\/|$)/,as?"/en":"/as")
  return <a className="lang-link" lang={as?"en":"as"} href={target}>{as?"English":"অসমীয়া"}</a>
}
