"use client"
import Link from "next/link"
import {useRouter} from "next/navigation"
import {useState,type FormEvent} from "react"
export default function Login(){
  const router=useRouter()
  const [mode,setMode]=useState("login")
  const [secret,setSecret]=useState("")
  const [error,setError]=useState("")
  const [pending,setPending]=useState(false)
  async function submit(event:FormEvent<HTMLFormElement>){
    event.preventDefault()
    setPending(true)
    setError("")
    const data=Object.fromEntries(new FormData(event.currentTarget))
    const path=mode==="login"?"sign-in/email":mode==="setup"?"two-factor/enable":"two-factor/verify-totp"
    try{
      const response=await fetch("/api/auth/"+path,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(data)})
      if(!response.ok)throw new Error()
      const result=await response.json()
      if(mode==="login")setMode(result.twoFactorRedirect?"verify":"setup")
      else if(mode==="setup"){
        const uri=new URL(result.totpURI)
        setSecret(uri.searchParams.get("secret")||"")
        setMode("verify")
      }else router.replace("/admin")
    }catch{setError("Check your details and try again.")}
    finally{setPending(false)}
  }
  return <main className="wrap page"><Link className="brand" href="/en">TenderPaws</Link><h1>Staff sign in</h1>
    <form onSubmit={submit} key={mode}>
      {mode==="login"&&<label>Email<input type="email" name="email" autoComplete="username" required/></label>}
      {mode==="setup"&&<p>Set up your authenticator. Enter your password again to generate a setup key.</p>}
      {mode!=="verify"?<label>Password<input type="password" name="password" autoComplete="current-password" required/></label>:<>
        {secret&&<p>Enter this key manually in your authenticator app, then enter the six-digit code. <code>{secret}</code></p>}
        <label>Authenticator code<input name="code" required pattern="[0-9]{6}" inputMode="numeric" autoComplete="one-time-code"/></label></>}
      {error&&<p role="alert" className="error">{error}</p>}
      <button disabled={pending}>{mode==="login"?"Sign in":mode==="setup"?"Set up authenticator":"Verify code"}</button>
    </form>
  </main>
}
