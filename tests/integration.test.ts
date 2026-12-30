import {describe,it,expect,beforeAll,afterAll} from "vitest"
import {randomUUID} from "node:crypto"
import {readFile} from "node:fs/promises"
import {PGlite} from "@electric-sql/pglite"
import {origin} from "../lib/clinic"
import {submit} from "../lib/submit"
import {pool} from "../lib/auth.mjs"

const db=new PGlite()
const request={key:randomUUID(),name:"Test Parent",phone:"9000000000",pet:"Milo",animal:"Dog",date:new Date(Date.now()+86400000*5).toISOString().slice(0,10),time:"11:00",consent:"yes"}
function post(input:object,site=origin,kind:"appointment"|"contact"="appointment"){
  const body=JSON.stringify(input)
  return submit(new Request(origin+"/api/appointments",{method:"POST",headers:{origin:site,"content-type":"application/json","content-length":String(Buffer.byteLength(body))},body}),kind)
}
describe("database-backed requests",()=>{
  beforeAll(async()=>{
    await db.exec('CREATE TABLE "user"(id text primary key)')
    await db.exec(await readFile("db/001.sql","utf8"))
    const client={query:(q:string|{text:string},params:unknown[])=>db.query(typeof q==="string"?q:q.text,params),release:()=>{}}
    Object.assign(pool,{connect:async()=>client,query:client.query})
  })
  afterAll(async()=>{await db.close();await pool.end()})
  it("rejects a cross-origin request",async()=>expect((await post(request,"https://invalid.example")).status).toBe(403))
  it("stores one request and returns the same reference on retry",async()=>{
    const first=await post(request)
    expect(first.status).toBe(201)
    const data=await first.json()
    expect(data.state).toBe("received")
    expect(await (await post(request)).json()).toEqual(data)
    expect((await post({...request,name:"Different"})).status).toBe(409)
    expect((await db.query("select id from requests")).rows).toHaveLength(1)
  })
  it("checks consent, closing hours and exceptions",async()=>{
    expect((await post({...request,consent:""})).status).toBe(422)
    expect((await post({...request,time:"20:00"})).status).toBe(422)
    await db.query("insert into exceptions(day) values ($1)",[request.date])
    expect((await post({...request,key:randomUUID()})).status).toBe(422)
  })
  it("accepts general enquiries",async()=>{
    expect((await post({key:randomUUID(),name:"Test",consent:"yes",phone:"9000000000",message:"Directions?"},origin,"contact")).status).toBe(201)
  })
})
