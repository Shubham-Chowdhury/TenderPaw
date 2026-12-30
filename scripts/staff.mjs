import {betterAuth} from "better-auth"
import {pool,settings} from "../lib/auth.mjs"

const [email,name,...roles]=process.argv.slice(2)
const supported=["admin","reception","editor","translator","publisher","veterinarian"]
if(!email||!name||!roles.length||roles.some(r=>!supported.includes(r)))throw new Error("Expected email, name, then one or more staff roles")
const password=process.env.STAFF_PASSWORD
if(!password||password.length<14)throw new Error("Set a temporary STAFF_PASSWORD in the process environment")
const provisioner=betterAuth({...settings,emailAndPassword:{...settings.emailAndPassword,disableSignUp:false}})
try{
  const {user}=await provisioner.api.signUpEmail({body:{email,name,password}})
  await pool.query("INSERT INTO staff(id,roles) VALUES($1,$2)",[user.id,roles])
  await pool.query('DELETE FROM session WHERE "userId"=$1',[user.id])
  await pool.query("INSERT INTO audit(action,target) VALUES('staff.provision',$1)",[user.id])
  console.log("Staff provisioned. Complete authenticator enrollment on first sign-in.")
}finally{await pool.end()}
