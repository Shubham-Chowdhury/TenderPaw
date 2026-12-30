import {origin,locales,sections} from "@/lib/clinic"
import {published} from "@/lib/data"
export const dynamic="force-dynamic"
export default async function sitemap(){
  const urls=[]
  for(const locale of locales){
    const entries=await published(locale)
    const paths=["",...sections.filter(s=>!["services","stories","gallery","journal","doctors"].includes(s)||entries.some(e=>e.section===s)),...entries.map(e=>e.section+"/"+e.slug)]
    urls.push(...paths.map(p=>({url:origin+"/"+locale+(p?"/"+p:"")})))
  }
  return urls
}
