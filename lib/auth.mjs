import {betterAuth} from "better-auth"
import {twoFactor} from "better-auth/plugins"
import {Pool} from "pg"
import {drizzle} from "drizzle-orm/node-postgres"

const url = process.env.DATABASE_URL
const secret = process.env.BETTER_AUTH_SECRET
const baseURL = process.env.APP_ORIGIN
if (!url || !secret || secret.length < 32 || !baseURL) throw new Error("Missing database or authentication configuration")
export const pool = new Pool({connectionString:url,max:5,connectionTimeoutMillis:5000})
export const db = drizzle(pool)
/** @satisfies {import("better-auth").BetterAuthOptions} */
export const settings = {
  database:pool, secret, baseURL, trustedOrigins:[baseURL],
  emailAndPassword:{enabled:true,disableSignUp:true,minPasswordLength:14},
  session:{expiresIn:28800,updateAge:1800,cookieCache:{enabled:false},
    additionalFields:{mfaVerified:{type:"boolean",input:false,defaultValue:false,required:false}}
  },
  databaseHooks:{session:{create:{before:async(session,context)=>({
    data:{...session,mfaVerified:context?.path==="/two-factor/verify-totp"}
  })}}},
  advanced:{useSecureCookies:baseURL.startsWith("https:"),defaultCookieAttributes:{sameSite:"lax",httpOnly:true},
    ipAddress:{ipAddressHeaders:process.env.TRUST_PROXY==="true"?["x-real-ip"]:[]}},
  rateLimit:{enabled:true,storage:"database",window:60,max:15},
  plugins:[twoFactor({issuer:"TenderPaws",trustDeviceMaxAge:0})]
}
export const auth=betterAuth(settings)
