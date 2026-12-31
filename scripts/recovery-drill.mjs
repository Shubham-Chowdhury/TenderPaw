import {strict as assert} from "node:assert"
import {spawnSync} from "node:child_process"
import {randomUUID} from "node:crypto"
import {Pool} from "pg"
import sharp from "sharp"
import {betterAuth} from "better-auth"
import {settings,pool} from "../lib/auth.mjs"

const container=process.env.RECOVERY_CONTAINER
const sourceUrl=new URL(process.env.DATABASE_URL)
if(process.env.GITHUB_ACTIONS!=="true"||!/^[a-f0-9]{64}$/.test(container??"")||
  sourceUrl.hostname!=="127.0.0.1"||sourceUrl.pathname!=="/clinic_test"||sourceUrl.username!=="clinic"){
  throw new Error("Recovery drill requires the disposable CI service")
}
const targetUrl=new URL(sourceUrl)
targetUrl.pathname="/clinic_recovery"
const source=new Pool({connectionString:sourceUrl.href})
const target=new Pool({connectionString:targetUrl.href})

function postgres(args,input){
  return spawnSync("docker",["exec","-i",container,...args],{input,maxBuffer:16*1024*1024})
}
function checked(result,label){
  if(result.status!==0)throw new Error(label+" failed")
  return result.stdout
}
async function snapshot(pool){
  const {rows:tables}=await pool.query("SELECT tablename FROM pg_tables WHERE schemaname='public' ORDER BY tablename")
  const result=new Map()
  for(const {tablename} of tables){
    if(!/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(tablename))throw new Error("Unexpected table name")
    const {rows}=await pool.query(`SELECT md5(to_jsonb(t)::text) AS digest FROM public."${tablename}" t ORDER BY 1`)
    result.set(tablename,rows.map(r=>r.digest))
  }
  return result
}
const restore=archive=>postgres(["pg_restore","-U","clinic","-d","clinic_recovery","--single-transaction","--exit-on-error","--no-owner","--no-privileges"],archive)

async function drill(){
  const {rows:[server]}=await source.query("SELECT current_database() AS name,current_setting('server_version_num')::int AS version")
  assert.equal(server.name,"clinic_test")
  assert.equal(Math.floor(server.version/10000),16)
  const email="recovery@example.invalid"
  const password=randomUUID()
  const provision=betterAuth({...settings,database:source,emailAndPassword:{...settings.emailAndPassword,disableSignUp:false}})
  const {user}=await provision.api.signUpEmail({body:{name:"Recovery fixture",email,password}})
  const actor=user.id
  const revision=randomUUID()
  const image=await sharp({create:{width:20,height:20,channels:3,background:"white"}}).webp().toBuffer()
  assert.ok(actor)
  await source.query("INSERT INTO staff(id,roles) VALUES($1,ARRAY['reception','editor','publisher'])",[actor])
  await source.query(`INSERT INTO revisions(id,section,slug,locale,title,body,author,medical,published,media,alt_text,rights_ref)
    VALUES($1,'gallery','restore-test','en','Synthetic image','Recovery fixture',$2,false,true,$3,'Test image','fixture')`,[revision,actor,image])
  const {rows:[expired]}=await source.query(`INSERT INTO requests(retry_key,fingerprint,kind,name,phone,message,expires_at)
    VALUES($1,'synthetic','contact','Fixture','+919000000000','Expired',now()-interval '1 day') RETURNING id`,[randomUUID()])
  await source.query("INSERT INTO audit(action,target) VALUES('received',$1)",[expired.id])
  const before=await snapshot(source)
  assert.ok(before.get("requests").length>1)
  assert.ok(before.get("session").length>0)
  assert.ok(before.get("account").length>0)
  assert.ok(before.get("revisions").length>0)
  const started=performance.now()
  const archive=checked(postgres(["pg_dump","-U","clinic","-d","clinic_test","--format=custom","--no-owner","--no-privileges"]),"pg_dump")
  assert.equal(archive.subarray(0,5).toString(),"PGDMP")
  checked(postgres(["createdb","-U","clinic","--template=template0","clinic_recovery"]),"Create isolated target")
  const bad=restore(archive.subarray(0,Math.floor(archive.length/2)))
  assert.ok(bad.status>0,"Truncated archive must fail")
  assert.equal((await snapshot(target)).size,0,"Failed restore left tables behind")
  console.log("Truncated archive rejected. Target remains empty.")
  const restoreStart=performance.now()
  checked(restore(archive),"pg_restore")
  const elapsed=Math.round(performance.now()-restoreStart)
  const restored=await snapshot(target)
  assert.ok(JSON.stringify([...before])===JSON.stringify([...restored]),"Restored rows differ from source")
  console.log("Verified",restored.size,"tables and",Array.from(restored.values()).reduce((sum,rows)=>sum+rows.length,0),"rows. Archive bytes:",archive.length,"Restore ms:",elapsed)
  const {rows:[media]}=await target.query("SELECT media FROM revisions WHERE id=$1 AND published",[revision])
  assert.ok(media.media.equals(image),"Restored media differs")
  assert.equal((await sharp(media.media).metadata()).format,"webp")
  const {rows:[event]}=await target.query("SELECT max(id) AS id FROM audit")
  const {rows:[next]}=await target.query("INSERT INTO audit(action) VALUES('recovery.checked') RETURNING id")
  assert.ok(BigInt(next.id)>BigInt(event.id),"Audit sequence did not advance")
  // Recovered sessions must never resume automatically.
  await target.query('DELETE FROM session; DELETE FROM verification')
  assert.equal((await target.query("SELECT id FROM session")).rowCount,0)
  const env={...process.env,DATABASE_URL:targetUrl.href}
  for(const script of ["migrate","retention"]){
    checked(spawnSync(process.execPath,["scripts/"+script+".mjs"],{env}),script)
  }
  assert.equal((await target.query("SELECT id FROM requests WHERE id=$1",[expired.id])).rowCount,0)
  assert.equal((await target.query("SELECT id FROM audit WHERE target=$1",[expired.id])).rowCount,0)
  assert.equal((await target.query("SELECT id FROM staff WHERE id=$1 AND active",[actor])).rowCount,1)
  assert.equal((await target.query("SELECT id FROM requests WHERE state='confirmed'")).rowCount,1)
  assert.equal((await target.query("SELECT weekday FROM schedule")).rowCount,7)
  const auth=betterAuth({...settings,database:target})
  const result=await auth.api.signInEmail({body:{email,password}})
  assert.equal(result.user.id,actor)
  assert.equal((await target.query('SELECT id FROM session WHERE "userId"=$1 AND "mfaVerified"',[actor])).rowCount,0)
  console.log("Restored staff credentials verified. Old sessions revoked and MFA still required.")
  assert.ok(JSON.stringify([...before])===JSON.stringify([...(await snapshot(source))]),"Source changed during recovery")
  console.log("Migration replay, media, sequence, retention and source isolation passed. Drill ms:",Math.round(performance.now()-started))
}
try{await drill()}finally{await Promise.all([source.end(),target.end(),pool.end()])}
