import Image from "next/image"
import type {Entry} from "@/lib/data"

export function ContentCard({entry,href,headingLevel}:{entry:Entry,href:string,headingLevel:"h2"|"h3"}){
  const Heading=headingLevel
  return <article className="card elevated">
    {entry.has_image&&<Image unoptimized loading="lazy" className="card-img" width="640" height="480" src={"/api/media/"+entry.id} alt={entry.alt_text}/>}
    <Heading><a href={href}>{entry.title} <span aria-hidden>↗</span></a></Heading>
    <p className="muted">{entry.body.slice(0,160)}{entry.body.length>160?"…":""}</p>
  </article>
}
