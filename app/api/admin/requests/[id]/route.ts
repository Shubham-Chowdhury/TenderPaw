import {staff} from "@/lib/staff"
import {changeRequest} from "@/lib/update"
import {validOrigin} from "@/lib/submit"
export async function PATCH(request:Request,{params}:{params:Promise<{id:string}>}){
  if(!validOrigin(request))return new Response(null,{status:403})
  const user=await staff(request.headers)
  if(!user)return new Response(null,{status:401})
  if(!user.roles.includes("reception"))return new Response(null,{status:403})
  const {id}=await params
  try{
    const body=await request.json()
    return new Response(null,{status:await changeRequest(user.id,{...body,id})?204:409})
  }catch{return new Response(null,{status:422})}
}
