import {db} from "@/lib/auth.mjs"
import {staff} from "@/lib/staff"
import {sql} from "drizzle-orm"
import {z} from "zod"

export async function GET(request:Request,{params}:{params:Promise<{id:string}>}){
  const user=await staff(request.headers)
  if(!user)return new Response(null,{status:401})
  if(!user.roles.some(role=>["editor","publisher","veterinarian","translator"].includes(role)))return new Response(null,{status:403})
  const {id}=await params
  if(!z.uuid().safeParse(id).success)return new Response(null,{status:404})
  const row=(await db.execute<{media:Buffer}>(sql`SELECT media FROM revisions WHERE id=${id} AND NOT withdrawn`)).rows[0]
  if(!row?.media)return new Response(null,{status:404})
  return new Response(new Uint8Array(row.media),{headers:{"Content-Type":"image/webp","Cache-Control":"private, no-store"}})
}
