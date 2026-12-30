import {auth} from "@/lib/auth.mjs"
import {validOrigin} from "@/lib/submit"
const allowed=["sign-in/email","sign-out","two-factor/enable","two-factor/verify-totp"]
export async function POST(request:Request){
  const path=new URL(request.url).pathname.slice("/api/auth/".length)
  if(!validOrigin(request)||!allowed.includes(path))return new Response(null,{status:403})
  if(path==="two-factor/verify-totp"){
    const body=await request.clone().json().catch(()=>null)
    if(!body||body.trustDevice)return new Response(null,{status:400})
  }
  return auth.handler(request)
}
