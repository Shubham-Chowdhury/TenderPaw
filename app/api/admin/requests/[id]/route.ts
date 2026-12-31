import {staff} from "@/lib/staff"
import {changeRequest} from "@/lib/update"
import {validOrigin} from "@/lib/submit"
export async function PATCH(request:Request,{params}:{params:Promise<{id:string}>}){
  if(!validOrigin(request))return new Response(null,{status:403})
  const user=await staff(request.headers)
  if(!user)return new Response(null,{status:401})
  if(!user.roles.includes("reception"))return new Response(null,{status:403})
  const {id}=await params
  const length=Number(request.headers.get("content-length"))
  if(!Number.isSafeInteger(length)||length<1||length>4096)return new Response(null,{status:400})
  if(request.headers.get("content-type")?.split(";")[0]!=="application/json")return new Response(null,{status:415})
  try{
    const body=await request.json()
    return new Response(null,{status:await changeRequest(user.id,{...body,id})?204:409})
  }catch{return new Response(null,{status:422})}
}
