import {origin} from "@/lib/clinic"
export default function robots(){
  return {rules:{userAgent:"*",disallow:process.env.PUBLIC_INDEXING==="true"?["/admin","/api"]:["/"]},sitemap:origin+"/sitemap.xml"}
}
