import { z } from "zod"

const text = (max:number) => z.string().trim().min(1).max(max).refine(value=>!value.includes("\0"))
const phone = text(28).transform(value => value.replace(/[ ()-]/g,""))
  .pipe(z.string().regex(/^(?:\+91|91|0)?[6-9][0-9]{9}$/))
  .transform(value => "+91" + value.slice(-10))
const common = z.object({
  key:z.uuid(), name:text(80), phone, consent:z.literal("yes"),
  website:z.literal("").optional(), message:z.string().trim().max(500).refine(value=>!value.includes("\0")).optional()
})
const appointment = common.extend({
  pet:text(80), animal:text(40), service:z.string().max(100).optional(),
  date:z.iso.date(), time:z.string().regex(/^(?:[01]\d|2[0-3]):[0-5]\d$/)
})
export function parseRequest(raw:unknown,kind:"appointment"|"contact",now=new Date()){
  if(kind==="contact"){
    const data=common.extend({message:text(500)}).strict().parse(raw)
    return {...data,preferred:null,pet:null,animal:null,service:null,date:null,time:null}
  }
  const data=appointment.strict().parse(raw)
  const preferred=new Date(data.date+"T"+data.time+":00+05:30")
  if(preferred<=now || preferred.getTime()-now.getTime()>90*86400000) throw new RangeError("Invalid date")
  return {...data,preferred}
}
export function inHours(time:string,opens:string|null,closes:string|null){
  return !!opens && !!closes && time>=opens && time<closes
}
export const transitions:Record<string,string[]>={
  received:["contacted","confirmed","declined","cancelled"],
  contacted:["confirmed","declined","cancelled"],
  confirmed:["completed","cancelled","confirmed"],
  completed:[],declined:[],cancelled:[]
}
export function canMove(from:string,to:string){
  return transitions[from]?.includes(to) ?? false
}
