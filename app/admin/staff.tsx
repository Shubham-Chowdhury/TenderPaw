import {headers} from "next/headers"
import {redirect} from "next/navigation"
import {sql} from "drizzle-orm"
import {db} from "@/lib/auth.mjs"
import {actionStaff} from "@/lib/staff"
import {z} from "zod"

const roles=["admin","reception","editor","publisher","veterinarian","translator"]

async function access(form:FormData){
  "use server"
  const user=await actionStaff(await headers())
  if(!user?.roles.includes("admin"))redirect("/admin/login")
  const target=z.string().min(1).max(100).parse(form.get("id"))
  const selection=z.array(z.enum(roles)).min(1).safeParse(form.getAll("roles"))
  if(!selection.success)redirect("/admin?roleError=1")
  const permissions=selection.data
  const active=form.has("active")
  if(user.id===target)redirect("/admin?roleError=self")
  await db.transaction(async tx=>{
    await tx.execute(sql`SELECT id FROM staff WHERE active AND 'admin'=ANY(roles) ORDER BY id FOR UPDATE`)
    const allowed=await tx.execute(sql`SELECT id FROM staff WHERE active AND 'admin'=ANY(roles) AND id=${user.id}`)
    if(!allowed.rows.length)throw new Error("Access denied")
    const result=await tx.execute(sql`UPDATE staff SET roles=${sql.param(permissions)}::text[],active=${active} WHERE id=${target} RETURNING id`)
    if(!result.rows.length)throw new Error("Missing staff")
    await tx.execute(sql`DELETE FROM session WHERE "userId"=${target}`)
    await tx.execute(sql`INSERT INTO audit(actor,action,target) VALUES (${user.id},'staff.access',${target})`)
  })
  redirect("/admin?updated=staff")
}

export async function StaffManager({actor}:{actor:string}){
  const rows=await db.execute<{id:string,name:string,roles:string[],active:boolean}>(sql`SELECT staff.id,u.name,roles,active FROM staff JOIN "user" u ON u.id=staff.id ORDER BY u.name`)
  const events=await db.execute<{id:string,action:string,at:string}>(sql`SELECT id,action,to_char(at AT TIME ZONE 'Asia/Kolkata','YYYY-MM-DD HH24:MI') as at FROM audit ORDER BY id DESC LIMIT 30`)
  return <>
    <details className="card"><summary>Staff permissions</summary>{rows.rows.map(row=><div key={row.id} className="card"><h2>{row.name}</h2>
      {row.id===actor?<p className="muted">Your roles · {row.roles.join(", ")}</p>:<form action={access}>
        <input name="id" type="hidden" value={row.id}/>
        <div className="role-grid">
          {roles.map(role=><label className="consent" key={role}><input type="checkbox" name="roles" value={role} defaultChecked={row.roles.includes(role)}/>{role}</label>)}
        </div>
        <label className="consent"><input type="checkbox" name="active" defaultChecked={row.active}/>Active</label>
        <button>Save and revoke sessions</button>
      </form>}</div>)}
    </details>
    <details className="card"><summary>Latest audit events · IST</summary>{events.rows.map(event=><p key={event.id} className="muted">{event.at} · {event.action}</p>)}</details>
  </>
}
