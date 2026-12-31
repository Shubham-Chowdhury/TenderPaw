import {db} from "./auth.mjs"
import {sql} from "drizzle-orm"
import {canMove} from "./requests"
import {isOpen} from "./data"
import {z} from "zod"

const update=z.object({id:z.uuid(),version:z.coerce.number().int().positive(),state:z.string(),confirmed:z.string().optional()})
export async function changeRequest(actor:string,raw:unknown){
  const data=update.parse(raw)
  const time=z.string().regex(/^\d{4}-\d{2}-\d{2}T(?:[01]\d|2[0-3]):[0-5]\d$/)
  if(data.state==="confirmed"&&(!time.safeParse(data.confirmed).success||!z.iso.date().safeParse(data.confirmed?.slice(0,10)).success))return false
  const confirmed=data.state==="confirmed"&&data.confirmed?new Date(data.confirmed+":00+05:30"):null
  if(data.state==="confirmed"&&(!confirmed||!Number.isFinite(+confirmed)||+confirmed<=Date.now()))return false
  return db.transaction(async tx=>{
    const locked=await tx.execute<{kind:string,state:string}>(sql`SELECT kind,state FROM requests WHERE id=${data.id} AND version=${data.version} AND expires_at>now() FOR UPDATE`)
    const old=locked.rows[0]
    if(!old||!canMove(old.state,data.state)||old.kind==="contact"&&data.state==="confirmed")return false
    if(confirmed&&data.confirmed&&!await isOpen(tx,data.confirmed.slice(0,10),data.confirmed.slice(11)))return false
    await tx.execute(sql`UPDATE requests SET state=${data.state},confirmed=coalesce(${confirmed},confirmed),version=version+1 WHERE id=${data.id}`)
    await tx.execute(sql`INSERT INTO audit(actor,action,target) VALUES (${actor},${"request."+data.state},${data.id})`)
    return true
  })
}
