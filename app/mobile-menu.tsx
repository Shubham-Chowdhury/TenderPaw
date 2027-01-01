"use client"
import {X} from "lucide-react"
import {useEffect,useRef,useState,type ReactNode} from "react"

export function MobileMenu({label,closeLabel,children}:{label:string,closeLabel?:string,children:ReactNode}){
  const ref=useRef<HTMLDetailsElement>(null)
  const [open,setOpen]=useState(false)

  function closeMenu(focusSummary = false){
    if(!ref.current?.open)return
    ref.current.open=false
    setOpen(false)
    if(focusSummary)ref.current.querySelector("summary")?.focus()
  }

  useEffect(()=>{
    function onKeyDown(event:KeyboardEvent){
      if(event.key!=="Escape"||!ref.current?.open)return
      event.preventDefault()
      closeMenu(true)
    }
    function onPointerDown(event:PointerEvent){
      if(ref.current?.open&&event.target instanceof Node&&!ref.current.contains(event.target)){
        closeMenu(false)
      }
    }
    document.addEventListener("keydown",onKeyDown)
    document.addEventListener("pointerdown",onPointerDown)
    return ()=>{
      document.removeEventListener("keydown",onKeyDown)
      document.removeEventListener("pointerdown",onPointerDown)
    }
  },[])

  return <details
    ref={ref}
    className="menu"
    onToggle={event=>setOpen(event.currentTarget.open)}
    onKeyDown={event=>{
      if(event.key==="Escape"&&event.currentTarget.open){
        event.preventDefault()
        event.stopPropagation()
        closeMenu(true)
      }
    }}
    onClick={event=>{
      if(event.target instanceof HTMLElement&&event.target.closest("nav a")&&ref.current){
        ref.current.open=false
        setOpen(false)
      }
    }}>
    <summary
      aria-expanded={open}
      aria-label={open?(closeLabel||"Close"):label}
    >
      {open
        ? <X size={20} strokeWidth={2} aria-hidden="true"/>
        : (
          <svg
            width="22"
            height="14"
            viewBox="0 0 22 14"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            aria-hidden="true"
            focusable="false"
          >
            <path d="M1 3.5h20"/>
            <path d="M1 10.5h20"/>
          </svg>
        )}
    </summary>
    <nav aria-label={label}>{children}</nav>
  </details>
}
