import {auth,db} from "./auth.mjs"
import {sql} from "drizzle-orm"
import {origin} from "./clinic"

export async function actionStaff(headers:Headers){
  if(headers.get("origin")!==origin)return null
  return staff(headers)
}
export async function staff(headers:Headers){
  const session=await auth.api.getSession({headers})
  if(!session?.user)return null
  const result=await db.execute<{roles:string[]}>(sql`SELECT roles FROM staff JOIN "user" u ON u.id=staff.id
    JOIN session s ON s."userId"=staff.id
    WHERE active AND u."twoFactorEnabled" AND s."mfaVerified" AND s."expiresAt">now()
    AND s.id=${session.session.id} AND staff.id=${session.user.id}`)
  if(!result.rows.length)return null
  return {id:session.user.id,name:session.user.name,roles:result.rows[0].roles}
}
export async function inbox(id:string,state:string,offset:number){
  const records=await db.execute<{id:string,kind:string,name:string,phone:string,pet:string,animal:string,service:string,message:string,preferred:number,confirmed:number,state:string,version:number,consented_at:number}>(sql`
    SELECT id,kind,name,phone,pet,animal,service,message,extract(epoch from preferred)::float8*1000 preferred,extract(epoch from confirmed)::float8*1000 confirmed,state,version,extract(epoch from consented_at)::float8*1000 consented_at
    FROM requests WHERE expires_at>now() AND (${state}='' OR state=${state})
    ORDER BY consented_at DESC LIMIT 25 OFFSET ${offset}`)
  await db.execute(sql`INSERT INTO audit(actor,action) VALUES (${id},'inbox.read')`)
  return records.rows
}
