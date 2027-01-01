"use client"
import Link from "next/link"
import {TenderPawsLogoEmblem} from "@/components/welcome/WelcomeDecor"
import {useRouter} from "next/navigation"
import {useState,type FormEvent} from "react"

export default function Login(){
  const router=useRouter()
  const [error,setError]=useState("")
  const [pending,setPending]=useState(false)

  async function submit(event:FormEvent<HTMLFormElement>){
    event.preventDefault()
    setPending(true)
    setError("")
    const data=Object.fromEntries(new FormData(event.currentTarget))
    try{
      const response=await fetch("/api/auth/sign-in/email",{
        method:"POST",
        headers:{"Content-Type":"application/json"},
        body:JSON.stringify(data)
      })
      if(!response.ok)throw new Error()
      router.replace("/admin")
      router.refresh()
    }catch{
      setError("Check your details and try again.")
    }finally{
      setPending(false)
    }
  }

  return <main id="main" tabIndex={-1} className="auth-wrap">
    <div className="auth-card">
      <Link className="brand admin-brand" href="/en">
        <TenderPawsLogoEmblem className="clinic-brand-paw"/>
        <span className="admin-brand-copy">TenderPaws<small>Staff Portal</small></span>
      </Link>
      <h1>Staff sign in</h1>
      <form onSubmit={submit}>
        <label>Email<input type="email" name="email" autoComplete="username" required/></label>
        <label>Password<input type="password" name="password" autoComplete="current-password" required/></label>
        {error&&<p role="alert" className="banner-alert">{error}</p>}
        <button disabled={pending}>{pending?"Signing in…":"Sign in"}</button>
      </form>
    </div>
  </main>
}
