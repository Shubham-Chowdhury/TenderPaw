"use client"
import {useState} from "react"

export function Logout(){
  const [error,setError]=useState(false)
  async function logout(){
    try{
      const result=await fetch("/api/auth/sign-out",{method:"POST",headers:{"Content-Type":"application/json"},body:"{}"})
      if(!result.ok)throw new Error()
      window.location.replace(new URL("/admin/login",window.location.origin))
    }catch{setError(true)}
  }
  return <><button type="button" className="secondary" onClick={logout}>Sign out</button>{error&&<p role="alert" className="error">Sign out failed. Please retry.</p>}</>
}
