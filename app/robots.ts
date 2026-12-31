import {origin} from "@/lib/clinic"
export const dynamic="force-dynamic"
export default function robots(){
  return {rules:{userAgent:"*",disallow:process.env.PUBLIC_INDEXING==="true"?["/admin","/api"]:["/"]},sitemap:origin+"/sitemap.xml"}
}
