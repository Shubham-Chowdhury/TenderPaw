import {test,expect} from "@playwright/test"
import {randomUUID} from "node:crypto"
import {betterAuth} from "better-auth"
import {createOTP} from "@better-auth/utils/otp"
import {pool,settings} from "../lib/auth.mjs"

function decode(secret:string){
  const digits="ABCDEFGHIJKLMNOPQRSTUVWXYZ234567"
  const bits=secret.replace(/=/g,"").split("").map(c=>digits.indexOf(c).toString(2).padStart(5,"0")).join("")
  return Uint8Array.from(bits.match(/.{8}/g)!.map(x=>parseInt(x,2)))
}
test("reception enrollment, callback confirmation and sign out",async({page})=>{
  page.on("response",res=>{if(res.url().includes("/api/auth/"))console.log("Authentication status",res.status())})
  const email=randomUUID()+"@example.invalid"
  const password=randomUUID()
  const provision=betterAuth({...settings,rateLimit:{...settings.rateLimit,storage:"database"},emailAndPassword:{enabled:true,disableSignUp:false}})
  const {user}=await provision.api.signUpEmail({body:{name:"Test Reception",email,password}})
  try{
    await pool.query("INSERT INTO staff(id,roles) VALUES($1,ARRAY['reception'])",[user.id])
    const pet="Test"+randomUUID().slice(0,6)
    await pool.query("INSERT INTO requests(retry_key,fingerprint,kind,name,phone,pet,animal,preferred,expires_at) VALUES($1,$2,$3,$4,$5,$6,$7,now()+interval '1 day',now()+interval '30 days')",[randomUUID(),"test","appointment","Test","+919000000000",pet,"Dog"])
    await page.goto("/admin/login")
    await page.getByLabel("Email").fill(email)
    await page.getByLabel("Password").fill(password)
    await page.getByRole("button",{name:"Sign in"}).click()
    await expect(page.getByRole("button",{name:"Set up authenticator"})).toBeVisible()
    expect((await page.request.get("/api/admin/requests")).status()).toBe(401)
    await page.getByLabel("Password").fill(password)
    await page.getByRole("button",{name:"Set up authenticator"}).click()
    await expect(page.locator("code")).toBeVisible()
    const secret=await page.locator("code").innerText()
    await page.getByLabel("Authenticator code").fill(await createOTP(decode(secret)).totp())
    await page.getByRole("button",{name:"Verify code"}).click()
    await expect(page.getByRole("heading",{name:"Reception"})).toBeVisible()
    const record=page.locator("details").filter({hasText:pet}).first()
    await record.locator("summary").click()
    await record.getByLabel("Update status").selectOption("confirmed")
    await record.getByLabel("Confirmed time").fill(new Date(Date.now()+7*86400000).toISOString().slice(0,10)+"T14:00")
    await record.getByRole("button",{name:"Save status"}).click()
    await expect(page.getByRole("status")).toContainText("Request updated")
    await page.getByRole("button",{name:"Sign out"}).click()
    await expect.poll(async()=>(await page.request.get("/api/admin/requests")).status()).toBe(401)
  }finally{
    await pool.query('DELETE FROM "user" WHERE id=$1',[user.id])
    await pool.end()
  }
})
