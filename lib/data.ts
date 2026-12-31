import {sql} from "drizzle-orm"
import {inHours} from "./requests"
import {db} from "./auth.mjs"

export type Entry = {id:string,has_image:boolean,alt_text:string,rights_ref:string,testimonial:boolean,section:string,slug:string,locale:string,title:string,body:string,medical:boolean,clinical_by:string|null,language_by:string|null,published:boolean,withdrawn:boolean}
export async function published(locale:string){
  return (await db.execute<Entry>(sql`SELECT id,section,slug,title,body,locale,alt_text,media IS NOT NULL has_image,testimonial FROM revisions WHERE published AND locale=${locale} ORDER BY created DESC`)).rows
}
export type Hours = {weekday:number,opens:string|null,closes:string|null}
export async function isOpen(tx:Pick<typeof db,"execute">,date:string,time:string){
  const {rows:[window]}=await tx.execute<{opens:string|null,closes:string|null}>(sql`
    SELECT to_char(opens,'HH24:MI') opens,to_char(closes,'HH24:MI') closes FROM (
      SELECT opens,closes,0 priority FROM exceptions WHERE day=${date}::date
      UNION ALL SELECT opens,closes,1 FROM schedule WHERE weekday=extract(dow from ${date}::date)
    ) times ORDER BY priority LIMIT 1`)
  return !!window&&inHours(time,window.opens,window.closes)
}
export async function hours(){
  return (await db.execute<Hours>(sql`SELECT weekday, to_char(opens,'HH24:MI') opens, to_char(closes,'HH24:MI') closes FROM schedule ORDER BY weekday`)).rows
}
export function hoursLabel(rows:Hours[],as:boolean){
  const range=(h:Hours)=>h.opens&&h.closes?h.opens+"–"+h.closes:as?"বন্ধ":"Closed"
  if(rows.length===7&&rows.every(h=>range(h)===range(rows[0]))){
    return (as?"প্ৰতিদিনে":"Daily")+" · "+(range(rows[0])==="10:00–20:00"?"10 AM–8 PM":range(rows[0]))
  }
  const days=as?["দেও","সোম","মঙল","বুধ","বৃহস্পতি","শুক্ৰ","শনি"]:["Sun","Mon","Tue","Wed","Thu","Fri","Sat"]
  return rows.map(h=>days[h.weekday]+" "+range(h)).join(" · ")
}
