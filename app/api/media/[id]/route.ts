import {db} from "@/lib/auth.mjs"
import {sql} from "drizzle-orm"
import {z} from "zod"
import {locales} from "@/lib/clinic"

export async function GET(_:Request,{params}:{params:Promise<{id:string}>}){
  const {id}=await params
  if(!z.uuid().safeParse(id).success)return new Response(null,{status:404})
  const result=await db.execute<{media:Buffer,locale:string}>(sql`SELECT media,locale FROM revisions WHERE id=${id} AND published`)
  const row=result.rows[0]
  if(!row?.media||!locales.includes(row.locale))return new Response(null,{status:404})
  return new Response(new Uint8Array(row.media),{headers:{"Content-Type":"image/webp","Cache-Control":"private, no-store"}})
}
