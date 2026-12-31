import {test,expect,type Page} from "@playwright/test"
import sharp from "sharp"
import {randomUUID} from "node:crypto"
import {betterAuth} from "better-auth"
import {createOTP} from "@better-auth/utils/otp"
import {pool,settings} from "../lib/auth.mjs"

function decode(secret:string){
  const digits="ABCDEFGHIJKLMNOPQRSTUVWXYZ234567"
  const bits=secret.replace(/=/g,"").split("").map(c=>digits.indexOf(c).toString(2).padStart(5,"0")).join("")
  return Uint8Array.from(bits.match(/.{8}/g)!.map(x=>parseInt(x,2)))
}
const provision=betterAuth({...settings,rateLimit:{...settings.rateLimit,storage:"database"},emailAndPassword:{enabled:true,disableSignUp:false}})
async function signInWithRetry(send:()=>Promise<{status():number,headers():Record<string,string>}>){
  let response=await send()
  if(response.status()===429){
    const seconds=Number(response.headers()["x-retry-after"]||10)
    await new Promise(resolve=>setTimeout(resolve,(seconds+1)*1000))
    response=await send()
  }
  expect(response.status()).toBe(200)
}

async function enroll(page:Page,roles:string[]){
  const name="Test "+randomUUID().slice(0,8)
  const email=randomUUID()+"@example.invalid"
  const password=randomUUID()
  const {user}=await provision.api.signUpEmail({body:{name,email,password}})
  await pool.query("INSERT INTO staff(id,roles) VALUES($1,$2)",[user.id,roles])
  await page.goto("/admin/login")
  await page.getByLabel("Email").fill(email)
  await page.getByLabel("Password").fill(password)
  const signIn=async()=>{
    const response=page.waitForResponse(r=>r.url().endsWith("/api/auth/sign-in/email"))
    await page.getByRole("button",{name:"Sign in"}).click()
    return response
  }
  await signInWithRetry(signIn)
  await expect(page.getByRole("button",{name:"Set up authenticator"})).toBeVisible()
  expect((await page.request.get("/api/admin/requests")).status()).toBe(401)
  const pending=roles.length===1&&roles[0]==="reception"?await page.context().browser()!.newContext({baseURL:process.env.APP_ORIGIN}):null
  try{
    if(pending){
      await signInWithRetry(()=>pending.request.post("/api/auth/sign-in/email",{headers:{origin:process.env.APP_ORIGIN!},data:{email,password}}))
    }
    await page.getByLabel("Password").fill(password)
    await page.getByRole("button",{name:"Set up authenticator"}).click()
    await expect(page.locator("code")).toBeVisible()
    const secret=await page.locator("code").innerText()
    await page.getByLabel("Authenticator code").fill(await createOTP(decode(secret)).totp())
    await page.getByRole("button",{name:"Verify code"}).click()
    await expect(page.getByRole("button",{name:"Sign out"})).toBeVisible()
    if(pending)expect((await pending.request.get("/api/admin/requests")).status()).toBe(401)
  }finally{await pending?.close()}
  return user
}
test.beforeEach(async({page})=>{page.setDefaultTimeout(15000)})
test.afterAll(async()=>{await pool.end()})
test("reception enrollment, callback confirmation and sign out",async({page})=>{
  const user=await enroll(page,["reception"])
  try{
    await expect(page.getByText("Staff permissions",{exact:true})).toHaveCount(0)
    await expect(page.getByText("New content revision",{exact:true})).toHaveCount(0)
    expect((await page.request.get("/api/admin/media/"+randomUUID())).status()).toBe(403)
    const pet="Test"+randomUUID().slice(0,6)
    await pool.query("INSERT INTO requests(retry_key,fingerprint,kind,name,phone,pet,animal,preferred,expires_at) VALUES($1,$2,$3,$4,$5,$6,$7,now()+interval '1 day',now()+interval '30 days')",[randomUUID(),"test","appointment","Test","+919000000000",pet,"Dog"])
    await page.reload()
    await expect(page.getByRole("heading",{name:"Reception"})).toBeVisible()
    const record=page.locator("details").filter({hasText:pet}).first()
    await record.locator("summary").click()
    await record.getByLabel("Update status").selectOption("confirmed")
    await record.getByLabel("Confirmed time").fill(new Date(Date.now()+8*86400000).toISOString().slice(0,10)+"T14:00")
    await record.getByRole("button",{name:"Save status"}).click()
    await expect(page.getByRole("status")).toContainText("Request updated")
    await page.getByRole("button",{name:"Sign out"}).click()
    await expect.poll(async()=>(await page.request.get("/api/admin/requests")).status()).toBe(401)
  }finally{
    await pool.query('DELETE FROM "user" WHERE id=$1',[user.id])
  }
})

test("admin changes roles and revokes the editor session",async({page,browser})=>{
  const admin=await enroll(page,["admin"])
  const editorPage=await browser.newPage({baseURL:process.env.APP_ORIGIN})
  const editor=await enroll(editorPage,["editor"])
  await page.reload()
  try{
    await expect(editorPage.getByText("New content revision",{exact:true})).toBeVisible()
    await expect(editorPage.getByText("Clinic hours",{exact:true})).toHaveCount(0)
    expect((await editorPage.request.get("/api/admin/requests")).status()).toBe(403)
    await expect(page.getByText("New content revision",{exact:true})).toHaveCount(0)
    await expect(page.getByText("Clinic hours",{exact:true})).toBeVisible()
    await page.getByText("Clinic hours",{exact:true}).click()
    const exception=page.locator("form").filter({hasText:"Save exception"})
    const day=new Date(Date.now()+21*86400000).toISOString().slice(0,10)
    await exception.getByLabel("Date").fill(day)
    await exception.getByRole("button",{name:"Save exception"}).click()
    await expect.poll(async()=>(await pool.query("SELECT opens FROM exceptions WHERE day=$1",[day])).rows).toEqual([{opens:null}])
    await pool.query("DELETE FROM exceptions WHERE day=$1",[day])
    await page.reload()
    await page.getByText("Staff permissions",{exact:true}).click()
    const card=page.locator("div.card").filter({hasText:editor.name})
    await card.getByLabel("editor").uncheck()
    await card.getByRole("button",{name:"Save and revoke sessions"}).click()
    await expect(page.getByRole("alert").filter({hasText:"Select at least one role"})).toBeVisible()
    expect((await editorPage.request.get("/api/admin/requests")).status()).toBe(403)
    if(!await card.getByLabel("editor").isVisible())await page.getByText("Staff permissions",{exact:true}).click()
    await card.getByLabel("editor").uncheck()
    await card.getByLabel("reception").check()
    await card.getByRole("button",{name:"Save and revoke sessions"}).click()
    await expect.poll(async()=>(await pool.query("SELECT roles FROM staff WHERE id=$1",[editor.id])).rows[0].roles).toEqual(["reception"])
    expect((await editorPage.request.get("/api/admin/requests")).status()).toBe(401)
    await editorPage.goto("/admin")
    await expect(editorPage).toHaveURL(/admin\/login/)
    const {rows:[record]}=await pool.query("SELECT roles,active FROM staff WHERE id=$1",[editor.id])
    expect(record).toEqual({roles:["reception"],active:true})
    await expect(page.getByRole("status")).toHaveText("Staff permissions saved. Previous sessions revoked.")
    if(!await card.getByLabel("Active").isVisible())await page.getByText("Staff permissions",{exact:true}).click()
    await card.getByLabel("Active").uncheck()
    await card.getByRole("button",{name:"Save and revoke sessions"}).click()
    await expect.poll(async()=>(await pool.query("SELECT active FROM staff WHERE id=$1",[editor.id])).rows[0].active).toBe(false)
  }finally{
    await editorPage.close()
    await pool.query('DELETE FROM "user" WHERE id=ANY($1::text[])',[[admin.id,editor.id]])
  }
})

test("review, publish and withdraw a service and its image",async({page,request})=>{
  const user=await enroll(page,["editor","veterinarian","publisher","translator"])
  const slug="test-"+randomUUID()
  const title="Service "+slug
  const url="/en/services/"+slug
  try{
    await page.setViewportSize({width:360,height:800})
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(360)
    await page.getByText("New content revision",{exact:true}).click()
    const form=page.locator("form").filter({hasText:"Save draft"})
    await form.getByLabel("URL slug").fill(slug)
    await form.getByLabel("Title").fill(title)
    await form.getByLabel("Content",{exact:true}).fill("Synthetic service description")
    await form.getByLabel("Image description").fill("Test photo")
    await form.getByLabel("Permission record reference").fill("Synthetic fixture")
    const image=await sharp({create:{width:16,height:16,channels:3,background:"white"}}).png().toBuffer()
    await form.locator('input[type=file]').setInputFiles({name:"test.png",mimeType:"image/png",buffer:image})
    await form.getByRole("button",{name:"Save draft"}).click()
    const entry=page.locator("details").filter({hasText:title})
    await entry.locator("summary").click()
    const review=await entry.getByText("Review image").getAttribute("href")
    const media=review!.replace("/admin","")
    expect((await page.request.get(review!)).status()).toBe(200)
    expect((await request.get(review!)).status()).toBe(401)
    expect((await page.request.get(media)).status()).toBe(404)
    expect((await page.request.get(url)).status()).toBe(404)
    await expect(entry.locator('button[value="publish"]')).toHaveCount(0)
    await entry.getByRole("button",{name:"Approve medical copy"}).click()
    const publish=entry.getByRole("button",{name:"Publish"})
    await expect(entry.locator('button[value="publish"]')).toBeAttached()
    if(!await publish.isVisible())await entry.locator("summary").click()
    await publish.click()
    await expect(entry.locator("summary")).toContainText("Published")
    await page.goto(url)
    await expect(page.getByRole("img",{name:"Test photo"})).toBeVisible()
    await page.goto("/admin")
    expect((await page.request.get(url)).status()).toBe(200)
    expect((await page.request.get(media)).headers()["content-type"]).toBe("image/webp")
    if(!await entry.getByRole("button",{name:"Withdraw"}).isVisible())await entry.locator("summary").click()
    await entry.getByRole("button",{name:"Withdraw"}).click()
    await expect(entry).toHaveCount(0)
    expect((await page.request.get(url)).status()).toBe(404)
    expect((await page.request.get(media)).status()).toBe(404)
    await page.getByText("New content revision",{exact:true}).click()
    await form.getByLabel("Language").selectOption("as")
    await form.getByLabel("URL slug").fill(slug)
    await form.getByLabel("Title").fill(title)
    await form.getByLabel("Content",{exact:true}).fill("Synthetic translation fixture")
    await form.getByRole("button",{name:"Save draft"}).click()
    await entry.locator("summary").click()
    await entry.getByRole("button",{name:"Approve medical copy"}).click()
    await expect(entry.locator('button[value="clinical"]')).toHaveCount(0)
    await expect(entry.locator('button[value="publish"]')).toHaveCount(0)
    if(!await entry.getByRole("button",{name:"Approve translation"}).isVisible())await entry.locator("summary").click()
    await entry.getByRole("button",{name:"Approve translation"}).click()
    await expect(entry.locator('button[value="publish"]')).toBeAttached()
    if(!await publish.isVisible())await entry.locator("summary").click()
    await publish.click()
    await expect(entry.locator("summary")).toContainText("Published")
    expect((await page.request.get("/as/services/"+slug)).status()).toBe(404)
  }finally{
    await pool.query("DELETE FROM revisions WHERE author=$1",[user.id])
    await pool.query('DELETE FROM "user" WHERE id=$1',[user.id])
  }
})