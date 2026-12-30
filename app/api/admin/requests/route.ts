import {inbox,staff} from "@/lib/staff"
export async function GET(request:Request){
  const user=await staff(request.headers)
  if(!user)return new Response(null,{status:401})
  if(!user.roles.includes("reception"))return new Response(null,{status:403})
  const params=new URL(request.url).searchParams
  const offset=Number(params.get("offset")||0)
  if(!Number.isSafeInteger(offset)||offset<0||offset>100000)return new Response(null,{status:400})
  return Response.json(await inbox(user.id,params.get("state")||"",offset))
}
