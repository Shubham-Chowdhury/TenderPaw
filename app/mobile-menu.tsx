"use client"
import type {ReactNode} from "react"

export function MobileMenu({label,children}:{label:string,children:ReactNode}){
  return <details className="menu"
    onKeyDown={event=>{
      if(event.key!=="Escape"||!event.currentTarget.open)return
      event.currentTarget.open=false
      event.currentTarget.querySelector("summary")?.focus()
    }}
    onBlur={event=>{
      if(!event.currentTarget.contains(event.relatedTarget))event.currentTarget.open=false
    }}>
    <summary>{label} <span aria-hidden>☰</span></summary>
    <nav aria-label={label}>{children}</nav>
  </details>
}
