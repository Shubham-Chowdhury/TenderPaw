import {db} from "./auth.mjs"
import {sql} from "drizzle-orm"

export async function pruneExpired(){
  const days=Number(process.env.AUDIT_RETENTION_DAYS||process.env.RETENTION_DAYS)
  if(!Number.isInteger(days)||days<1||days>3650)throw new Error("Invalid audit retention period")
  await db.transaction(async tx=>{
    await tx.execute(sql`WITH expired AS (DELETE FROM requests WHERE expires_at<=now() RETURNING id)
      DELETE FROM audit WHERE target IN (SELECT id::text FROM expired) OR at<=now()-${days}*interval '1 day'`)
    await tx.execute(sql`DELETE FROM limits WHERE until_at<=now()`)
    await tx.execute(sql`DELETE FROM session WHERE "expiresAt"<=now()`)
    await tx.execute(sql`DELETE FROM verification WHERE "expiresAt"<=now()`)
    await tx.execute(sql`DELETE FROM "rateLimit" WHERE "lastRequest"<extract(epoch from now()-interval '1 day')*1000`)
  })
}
