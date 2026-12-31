import {describe,it,expect,beforeAll,afterAll} from "vitest"
import {randomUUID} from "node:crypto"
import {readFile} from "node:fs/promises"
import {PGlite} from "@electric-sql/pglite"
import {origin} from "../lib/clinic"
import {submit,limited} from "../lib/submit"
import {pool} from "../lib/auth.mjs"
import {changeRequest} from "../lib/update"
import {hours,published} from "../lib/data"
import {inbox} from "../lib/staff"
import {pruneExpired} from "../lib/retention.mjs"

const native=process.env.TEST_BACKEND==="postgres16"
const memory=native?null:new PGlite()
const request={key:randomUUID(),name:"Test Parent",phone:"9000000000",pet:"Milo",animal:"Dog",date:new Date(Date.now()+86400000*5).toISOString().slice(0,10),time:"11:00",consent:"yes"}
function post(input:object,site=origin,kind:"appointment"|"contact"="appointment"){
  const body=JSON.stringify(input)
  return submit(new Request(origin+"/api/appointments",{method:"POST",headers:{origin:site,"content-type":"application/json","content-length":String(Buffer.byteLength(body)),"x-real-ip":"192.0.2.1"},body}),kind)
}
describe("database-backed requests",()=>{
  beforeAll(async()=>{
    process.env.TRUST_PROXY="true"
    if(process.env.GITHUB_ACTIONS==="true"&&!native)throw new Error("CI requires TEST_BACKEND=postgres16")
    if(memory){
      await memory.exec(`CREATE TABLE "user"(id text primary key);
        CREATE TABLE session(id text primary key,"expiresAt" timestamptz);
        CREATE TABLE verification(id text primary key,"expiresAt" timestamptz);
        CREATE TABLE "rateLimit"(id text primary key,"lastRequest" bigint);`)
      for(const migration of ["001","002"])await memory.exec(await readFile("db/"+migration+".sql","utf8"))
      const client={query:(q:string|{text:string},params:unknown[])=>memory.query(typeof q==="string"?q:q.text,params),release:()=>{}}
      Object.assign(pool,{connect:async()=>client,query:client.query})
    }else{
      const {rows:[server]}=await pool.query("SELECT current_database() AS name, current_setting('server_version_num')::int AS version, version() AS engine")
      expect(server.name).toBe("clinic_test")
      expect(server.version).toBeGreaterThanOrEqual(160000)
      expect(server.version).toBeLessThan(170000)
      expect(server.engine).toMatch(/^PostgreSQL 16\./)
      console.log("Native integration server:",server.engine)
    }
  })
  afterAll(async()=>{await memory?.close();await pool.end()})
  it("ignores untrusted forwarding headers and limits repeated requests",async()=>{
    process.env.TRUST_PROXY="false"
    try{
      for(let i=1;i<=11;i++){
        const req=new Request(origin,{headers:{"x-real-ip":"192.0.2."+i}})
        expect(await limited(req)).toBe(i>10)
      }
    }finally{
      process.env.TRUST_PROXY="true"
      await pool.query("DELETE FROM limits")
    }
  })
  it("reads the migrated weekly schedule and publication schema",async()=>{
    const weekly=await hours()
    expect(weekly).toHaveLength(7)
    expect(weekly.every(row=>row.opens==="10:00"&&row.closes==="20:00")).toBe(true)
    expect(await published("en")).toEqual([])
  })
  it("rejects a cross-origin request",async()=>expect((await post(request,"https://invalid.example")).status).toBe(403))
  it("rejects unsupported and oversized payloads before database writes",async()=>{
    for(const [type,size,status] of [["text/plain",2,415],["application/json",16385,400],["application/json",-1,400]]){
      const response=await submit(new Request(origin+"/api/contact",{method:"POST",headers:{origin,"content-type":String(type),"content-length":String(size)},body:"{}"}),"contact")
      expect(response.status).toBe(status)
    }
  })
  it("stores one request and returns the same reference on retry",async()=>{
    const first=await post(request)
    expect(first.status).toBe(201)
    const data=await first.json()
    expect(data.state).toBe("received")
    expect(await (await post(request)).json()).toEqual(data)
    expect((await post({...request,name:"Different"})).status).toBe(409)
    expect((await pool.query("select id from requests where retry_key=$1",[request.key])).rows).toHaveLength(1)
  })
  it("preserves the preferred time and rejects stale status updates",async()=>{
    const {rows:[saved]}=await pool.query("SELECT id,version,preferred FROM requests WHERE retry_key=$1",[request.key])
    const confirmed=request.date+"T14:00"
    const update={id:saved.id,version:saved.version,state:"confirmed",confirmed}
    expect(await changeRequest("test-reception",{...update,confirmed:"2030-02-30T14:00"})).toBe(false)
    expect(await changeRequest("test-reception",{...update,confirmed:request.date+"T20:00"})).toBe(false)
    expect(await changeRequest("test-reception",update)).toBe(true)
    expect(await changeRequest("test-reception",{...update,state:"cancelled"})).toBe(false)
    const [record]=await inbox("test-reception","confirmed",0)
    expect(record.id).toBe(saved.id)
    expect(record.version).toBe(saved.version+1)
    expect(record.preferred).toBe(Date.parse(request.date+"T11:00:00+05:30"))
    expect(record.confirmed).toBe(Date.parse(confirmed+":00+05:30"))
    const audit=await pool.query("SELECT action FROM audit WHERE target=$1 ORDER BY id",[saved.id])
    expect(audit.rows.map(row=>row.action)).toEqual(["received","request.confirmed"])
  })
  it("checks consent, closing hours and exceptions",async()=>{
    expect((await post({...request,consent:""})).status).toBe(422)
    expect((await post({...request,time:"20:00"})).status).toBe(422)
    await pool.query("insert into exceptions(day) values ($1)",[request.date])
    expect((await post({...request,key:randomUUID()})).status).toBe(422)
    const {rows:[saved]}=await pool.query("SELECT id,version FROM requests WHERE retry_key=$1",[request.key])
    expect(await changeRequest("test-reception",{...saved,state:"confirmed",confirmed:request.date+"T15:00"})).toBe(false)
  })
  it("rejects a service without a published revision",async()=>{
    const date=new Date(Date.now()+86400000*6).toISOString().slice(0,10)
    const result=await post({...request,key:randomUUID(),date,service:"Unpublished service"})
    expect(result.status).toBe(422)
    expect((await result.json()).field).toBe("service")
  })
  it("accepts general enquiries and purges only expired records",async()=>{
    const result=await post({key:randomUUID(),name:"Test",consent:"yes",phone:"9000000000",message:"Directions?"},origin,"contact")
    expect(result.status).toBe(201)
    const {reference}=await result.json()
    const {rows:[contact]}=await pool.query("SELECT kind,preferred,pet,animal FROM requests WHERE id=$1",[reference])
    expect(contact).toEqual({kind:"contact",preferred:null,pet:null,animal:null})
    expect(await changeRequest("test-reception",{id:reference,version:1,state:"confirmed",confirmed:request.date+"T14:00"})).toBe(false)
    await pool.query("UPDATE requests SET expires_at=now()-interval '1 day' WHERE id=$1",[reference])
    expect((await inbox("test-reception","",0)).some(r=>r.id===reference)).toBe(false)
    await pruneExpired()
    expect((await pool.query("SELECT id FROM requests WHERE id=$1",[reference])).rows).toHaveLength(0)
    expect((await pool.query("SELECT id FROM audit WHERE target=$1",[reference])).rows).toHaveLength(0)
    expect((await pool.query("SELECT id FROM requests WHERE retry_key=$1",[request.key])).rows).toHaveLength(1)
  })
})
