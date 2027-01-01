import {StaffManager} from "./staff"
import {Logout} from "./logout"
import {TenderPawsLogoEmblem} from "@/components/welcome/WelcomeDecor"
import Link from "next/link"
import type {Metadata} from "next"
import {headers} from "next/headers"
import {redirect} from "next/navigation"
import {staff,actionStaff,inbox} from "@/lib/staff"
import {ist} from "@/lib/clinic"
import {transitions} from "@/lib/requests"
import {changeRequest} from "@/lib/update"
import {db} from "@/lib/auth.mjs"
import {sql} from "drizzle-orm"
import {ContentManager} from "./content"

export const metadata:Metadata={
  title:"Staff dashboard | TenderPaws Vet Clinic",
  robots:{index:false,follow:false}
}

const updates:Record<string,string>={
  "1":"Request updated.", staff:"Staff permissions saved. Previous sessions revoked.",
  hours:"Clinic hours saved.", exception:"Special hours saved.", draft:"Draft saved.",
  clinical:"Medical copy approved.", language:"Translation approved.",
  publish:"Content published.", withdraw:"Content withdrawn."
}

async function update(form:FormData){
  "use server"
  const user=await actionStaff(await headers())
  if(!user?.roles.includes("reception"))redirect("/admin/login")
  const done=await changeRequest(user.id,Object.fromEntries(form))
  redirect(done?"/admin?updated=1":"/admin?conflict=1")
}

export default async function Admin({searchParams}:{searchParams:Promise<Record<string,string>>}){
  const user=await staff(await headers())
  if(!user)redirect("/admin/login")
  const query=await searchParams
  const state=Object.hasOwn(transitions,query.state)?query.state:""
  const offset=Math.max(0,Math.min(100000,Number.parseInt(query.offset)||0))
  const reception=user.roles.includes("reception")
  const requests=reception?await inbox(user.id,state,offset):[]
  const metrics=reception?(await db.execute<{state:string,count:number}>(sql`SELECT state,count(*)::int count FROM requests WHERE expires_at>now() GROUP BY state`)).rows:[]

  return <>
    <a className="skip" href="#main">Skip to dashboard</a>
    <main id="main" tabIndex={-1} className="wrap page">
      <div className="admin-topbar">
        <Link className="brand admin-brand" href="/admin">
          <TenderPawsLogoEmblem className="clinic-brand-paw"/>
          <span className="admin-brand-copy">TenderPaws<small>Staff Dashboard</small></span>
        </Link>
        <div className="row">
          <span className="muted">{user.name}</span>
          <Logout/>
        </div>
      </div>

      {Object.hasOwn(updates,query.updated)&&<p role="status" className="banner-status">{updates[query.updated]}</p>}
      {query.roleError&&<p role="alert" className="banner-alert">{query.roleError==="self"?"You cannot change your own roles.":"Select at least one role before saving."}</p>}
      {query.conflict&&<p role="alert" className="banner-alert">Choose a future time during clinic hours or refresh the request before trying again.</p>}

      {!reception&&<h1>Staff dashboard</h1>}
      {reception&&<section>
        <h1>Reception</h1>
        <div className="filter-pills">
          <Link className="filter-pill" href="/admin" aria-current={!state?"page":undefined}>All requests</Link>
          {metrics.map(m=><a className="filter-pill" key={m.state} href={"/admin?state="+m.state} aria-current={state===m.state?"page":undefined}>{m.state} ({m.count})</a>)}
        </div>
        {!requests.length&&<p className="muted">No requests in this view.</p>}
        {requests.map(r=><details key={r.id} className="card">
          <summary>{r.pet||"Contact enquiry"} · {r.state} · {ist(r.preferred||r.consented_at)}</summary>
          <p>{r.name} · <a className="inline-link" href={"tel:"+r.phone}>{r.phone}</a></p>
          <p>{r.animal} {r.service}</p><p>{r.message}</p>
          {r.preferred&&<p>Preferred time {ist(r.preferred)}</p>}{r.confirmed&&<p>Confirmed time {ist(r.confirmed)}</p>}
          {transitions[r.state].length>0&&<form action={update} className="card">
            <input type="hidden" name="id" value={r.id}/><input type="hidden" name="version" value={r.version}/>
            <label>Update status<select name="state">{transitions[r.state].filter(s=>s!=="confirmed"||r.kind==="appointment").map(s=><option key={s}>{s}</option>)}</select></label>
            {r.kind==="appointment"&&<label>Confirmed time (IST) · required for confirmation<input name="confirmed" type="datetime-local"/></label>}
            <button>Save status</button>
          </form>}
        </details>)}
        <div className="links">{offset>0&&<a className="btn secondary" href={"/admin?state="+state+"&offset="+(offset-25)}>Previous</a>}{requests.length===25&&<a className="btn secondary" href={"/admin?state="+state+"&offset="+(offset+25)}>Next</a>}</div>
      </section>}
      <ContentManager user={user}/>
      {user.roles.includes("admin")&&<StaffManager actor={user.id}/>}
    </main>
  </>
}
