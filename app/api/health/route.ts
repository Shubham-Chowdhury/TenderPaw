import {pool} from "@/lib/auth.mjs"

export const dynamic="force-dynamic"

export async function GET(){
  const headers={"Cache-Control":"no-store","X-Robots-Tag":"noindex"}
  const days=Number(process.env.RETENTION_DAYS)
  if(!Number.isInteger(days)||days<1||days>3650)return Response.json({status:"unavailable"},{status:503,headers})
  try{
    const {rows:[result]}=await pool.query(`SELECT
      (SELECT count(*) FROM schedule)=7 AS ready,
      (SELECT count("mfaVerified") FROM session WHERE false) AS sessions,
      (SELECT count(media) FROM revisions WHERE false) AS images`)
    if(result.ready)return Response.json({status:"ready"},{headers})
  }catch{
    // Avoid exposing connection details to public health probes.
  }
  return Response.json({status:"unavailable"},{status:503,headers})
}
