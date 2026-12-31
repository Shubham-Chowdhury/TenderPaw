import {createHmac} from "node:crypto"
import {isIP} from "node:net"
import {sql} from "drizzle-orm"
import {db} from "./auth.mjs"
import {inHours,parseRequest} from "./requests"
import {origin,locales} from "./clinic"
import {ZodError} from "zod"

export function validOrigin(request:Request){
  return request.headers.get("origin")===origin
}
export async function limited(request:Request){
  const forwarded=process.env.TRUST_PROXY==="true"?request.headers.get("x-real-ip"):null
  const ip=forwarded&&isIP(forwarded)?forwarded:"local"
  const bucket=createHmac("sha256",process.env.BETTER_AUTH_SECRET!).update(ip).digest("hex")
  const result=await db.execute<{count:number}>(sql`
    INSERT INTO limits (bucket,count,until_at) VALUES (${bucket},1,now()+interval '10 minutes')
    ON CONFLICT(bucket) DO UPDATE SET count=CASE WHEN limits.until_at<=now() THEN 1 ELSE limits.count+1 END,
      until_at=CASE WHEN limits.until_at<=now() THEN now()+interval '10 minutes' ELSE limits.until_at END
    RETURNING count`)
  return result.rows[0].count>10
}
export async function submit(request:Request,kind:"appointment"|"contact"){
  const fail=(status:number,field?:string)=>Response.json({error:"Request rejected",field},{status})
  if(!validOrigin(request))return fail(403)
  const length=Number(request.headers.get("content-length"))
  if(!Number.isSafeInteger(length)||length<1||length>16384)return fail(400)
  try{
    if(await limited(request))return fail(429)
    const type=request.headers.get("content-type")?.split(";")[0]
    const json=type==="application/json"
    if(!json&&type!=="application/x-www-form-urlencoded"&&type!=="multipart/form-data")return fail(415)
    const raw=json?await request.json():Object.fromEntries(await request.formData())
    if(!raw||typeof raw!=="object"||Array.isArray(raw))return fail(400)
    const locale=raw.locale==="as"?"as":"en"
    if(raw.locale!==undefined&&!locales.includes(raw.locale))return fail(422,"locale")
    delete raw.locale
    const data=parseRequest(raw,kind)
    const fingerprint=createHmac("sha256",process.env.BETTER_AUTH_SECRET!).update(JSON.stringify([kind,data])).digest("hex")
    const days=Number(process.env.RETENTION_DAYS)
    if(!Number.isInteger(days)||days<1||days>3650)return fail(503)
    const result=await db.transaction(async tx=>{
      if(data.date&&data.time){
        const hours=await tx.execute<{opens:string|null,closes:string|null}>(sql`
          SELECT to_char(opens,'HH24:MI') opens,to_char(closes,'HH24:MI') closes FROM (
            SELECT opens,closes,0 priority FROM exceptions WHERE day=${data.date}::date
            UNION ALL SELECT opens,closes,1 FROM schedule WHERE weekday=extract(dow from ${data.date}::date)
          ) times ORDER BY priority LIMIT 1`)
        const h=hours.rows[0]
        if(!h||!inHours(data.time,h.opens,h.closes))return fail(422,"time")
        if(data.service){
          const approved=await tx.execute(sql`SELECT id FROM revisions WHERE section='services' AND published AND locale=${locale} AND title=${data.service}`)
          if(!approved.rows.length)return fail(422,"service")
        }
      }
      const inserted=await tx.execute<{id:string}>(sql`
        INSERT INTO requests (retry_key,fingerprint,kind,name,phone,pet,animal,service,preferred,message,expires_at)
        VALUES (${data.key},${fingerprint},${kind},${data.name},${data.phone},${data.pet},${data.animal},
          ${data.service||null},${data.preferred},${data.message||null},now()+${days}*interval '1 day')
        ON CONFLICT(retry_key) DO NOTHING RETURNING id`)
      const fresh=inserted.rows[0]
      if(fresh)await tx.execute(sql`INSERT INTO audit(action,target) VALUES ('received',${fresh.id})`)
      const existing=fresh|| (await tx.execute<{id:string}>(sql`SELECT id FROM requests WHERE retry_key=${data.key} AND fingerprint=${fingerprint}`)).rows[0]
      if(!existing)return fail(409)
      if(!json&&!request.headers.get("accept")?.includes("application/json")){
        return Response.redirect(new URL("/"+locale+"/received",origin),303)
      }
      return Response.json({reference:existing.id,state:"received"},{status:fresh?201:200})
    })
    return result
  }catch(error){
    if(error instanceof ZodError)return fail(422,String(error.issues[0]?.path[0]||""))
    if(error instanceof RangeError)return fail(422,"date")
    if(error instanceof SyntaxError||error instanceof TypeError)return fail(400)
    return fail(503)
  }
}
