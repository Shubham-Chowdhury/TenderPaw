import {db} from "@/lib/auth.mjs"
import {sql} from "drizzle-orm"
import {headers} from "next/headers"
import {redirect} from "next/navigation"
import {actionStaff} from "@/lib/staff"
import {hours,type Entry} from "@/lib/data"
import {z} from "zod"
import {imageUpload} from "@/lib/media"

const sections=["services","doctors","journal","gallery","stories","faq","about","terms","privacy"]
const draft=z.object({section:z.enum(sections),slug:z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/).max(80),title:z.string().trim().min(1).max(100),body:z.string().trim().min(1).max(12000),locale:z.enum(["en","as"])})

async function edit(form:FormData){
  "use server"
  const user=await actionStaff(await headers())
  if(!user)redirect("/admin/login")
  const has=(role:string)=>user.roles.includes(role)
  const action=form.get("action")
  if(typeof action!=="string")throw new Error("Invalid action")
  await db.transaction(async tx=>{
    let id=String(form.get("id")||"")
    if(action==="draft"&&has("editor")){
      const data=draft.parse(Object.fromEntries(form))
      const medical=form.has("medical")||["services","journal","stories","faq"].includes(data.section)
      const file=form.get("media")
      const alt=String(form.get("alt")||"").trim().slice(0,250)
      const rights=String(form.get("rights")||"").trim().slice(0,120)
      const testimonial=form.has("testimonial")
      const media=file instanceof File&&file.size?await imageUpload(file,alt,rights):null
      if((data.section==="gallery"&&!media)||((testimonial||data.section==="stories")&&!rights))throw new Error("Image or consent reference required")
      const output=await tx.execute<{id:string}>(sql`INSERT INTO revisions(section,slug,locale,title,body,author,medical,media,alt_text,rights_ref,testimonial) VALUES (${data.section},${data.slug},${data.locale},${data.title},${data.body},${user.id},${medical},${media},${alt},${rights},${testimonial}) RETURNING id`)
      id=output.rows[0].id
    }else if((action==="hours"||action==="exception")&&has("admin")){
      const weekday=action==="hours"?z.coerce.number().int().min(0).max(6).parse(form.get("day")):null
      const time=z.string().regex(/^(?:[01]\d|2[0-3]):[0-5]\d$/)
      const opens=form.has("closed")?null:time.parse(form.get("opens"))
      const closes=form.has("closed")?null:time.parse(form.get("closes"))
      if(opens&&closes&&opens>=closes)throw new Error("Invalid hours")
      if(weekday===null){
        id=z.iso.date().parse(form.get("date"))
        await tx.execute(sql`INSERT INTO exceptions(day,opens,closes) VALUES (${id},${opens},${closes}) ON CONFLICT(day) DO UPDATE SET opens=excluded.opens,closes=excluded.closes`)
      }else{
        await tx.execute(sql`UPDATE schedule SET opens=${opens},closes=${closes} WHERE weekday=${weekday}`)
        id=String(weekday)
      }
    }else{
      const row=(await tx.execute<Entry>(sql`SELECT id,section,slug,locale,medical,clinical_by,language_by,withdrawn FROM revisions WHERE id=${z.uuid().parse(id)} FOR UPDATE`)).rows[0]
      if(!row||row.withdrawn)throw new Error("Invalid revision")
      if(action==="clinical"&&has("veterinarian"))await tx.execute(sql`UPDATE revisions SET clinical_by=${user.id} WHERE id=${id}`)
      else if(action==="language"&&has("translator"))await tx.execute(sql`UPDATE revisions SET language_by=${user.id} WHERE id=${id}`)
      else if(action==="publish"&&has("publisher")&&(!row.medical||row.clinical_by)&&(row.locale==="en"||row.language_by)){
        await tx.execute(sql`UPDATE revisions SET published=false WHERE section=${row.section} AND slug=${row.slug} AND locale=${row.locale}`)
        await tx.execute(sql`UPDATE revisions SET published=true WHERE id=${id}`)
      }else if(action==="withdraw"&&has("publisher"))await tx.execute(sql`UPDATE revisions SET published=false,withdrawn=true WHERE id=${id}`)
      else throw new Error("Action denied")
    }
    await tx.execute(sql`INSERT INTO audit(actor,action,target) VALUES (${user.id},${"content."+action},${id})`)
  })
  redirect("/admin?updated="+String(action))
}

export async function ContentManager({user}:{user:{roles:string[]}}){
  const has=(r:string)=>user.roles.includes(r)
  const content=["editor","publisher","translator","veterinarian"].some(has)
  const rows=content?(await db.execute<Entry>(sql`SELECT id,section,slug,locale,title,body,medical,clinical_by,language_by,published,withdrawn,rights_ref,media IS NOT NULL has_image FROM revisions WHERE NOT withdrawn ORDER BY created DESC LIMIT 100`)).rows:[]
  return <>
    {has("admin")&&<details className="card"><summary>Clinic hours</summary>{(await hours()).map(h=><form key={h.weekday} action={edit} className="card">
      <input type="hidden" name="day" value={h.weekday}/><h2>{["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"][h.weekday]}</h2>
      <div className="fields"><label>Opens<input type="time" name="opens" defaultValue={h.opens||""}/></label><label>Closes<input type="time" name="closes" defaultValue={h.closes||""}/></label></div>
      <label className="consent"><input type="checkbox" name="closed" defaultChecked={!h.opens}/>Closed</label><button name="action" value="hours">Save hours</button>
    </form>)}
      <form action={edit} className="card"><h2>Holiday or special hours</h2>
        <label>Date<input type="date" name="date" required/></label>
        <div className="fields"><label>Opens<input type="time" name="opens"/></label><label>Closes<input type="time" name="closes"/></label></div>
        <label className="consent"><input type="checkbox" name="closed" defaultChecked/>Closed</label>
        <button name="action" value="exception">Save exception</button>
      </form></details>}
    {has("editor")&&<details className="card"><summary>New content revision</summary><form action={edit} className="card">
      <label>Section<select name="section">{sections.map(s=><option key={s}>{s}</option>)}</select></label>
      <label>Language<select name="locale"><option value="en">English</option><option value="as">Assamese</option></select></label>
      <label>URL slug<input name="slug" pattern="[a-z0-9]+(-[a-z0-9]+)*" required/></label>
      <label>Title<input name="title" maxLength={100} required/></label><label>Content<textarea name="body" maxLength={12000} required/></label>
      <label className="consent"><input type="checkbox" name="medical"/>Contains medical information</label>
      <label>Image (JPEG, PNG or WebP, up to 4 MB)<input type="file" name="media" accept="image/jpeg,image/png,image/webp"/></label>
      <label>Image description<input name="alt" maxLength={250}/></label>
      <label>Permission record reference<input name="rights" maxLength={120}/></label>
      <label className="consent"><input type="checkbox" name="testimonial"/>Customer feedback</label>
      <button name="action" value="draft">Save draft</button>
    </form></details>}
    {content&&<section className="section-spacer"><h2>Content review</h2>{rows.map(row=><details key={row.id} className="card"><summary>{row.title} · {row.locale} · {row.published?"Published":"Draft"}</summary><p>{row.body}</p>{row.rights_ref&&<p className="muted">Permission record {row.rights_ref}</p>}
      {row.has_image&&<a className="inline-link" href={"/api/admin/media/"+row.id}>Review image</a>}
      <form action={edit}><input type="hidden" name="id" value={row.id}/>
        <div className="admin-actions">
          {row.medical&&!row.clinical_by&&has("veterinarian")&&<button name="action" value="clinical">Approve medical copy</button>}
          {row.locale==="as"&&!row.language_by&&has("translator")&&<button name="action" value="language">Approve translation</button>}
          {has("publisher")&&<>{!row.published&&(!row.medical||row.clinical_by)&&(row.locale==="en"||row.language_by)&&<button name="action" value="publish">Publish</button>}<button className="danger" name="action" value="withdraw">Withdraw</button></>}
        </div>
      </form>
    </details>)}</section>}
  </>
}
