import sharp from "sharp"

export async function imageUpload(file:File,alt:string,rights:string){
  if(!file.size||file.size>4*1024*1024||!alt.trim()||!rights.trim())throw new Error("Image, description and consent reference required")
  const image=sharp(Buffer.from(await file.arrayBuffer()),{limitInputPixels:16000000,failOn:"warning"})
  const meta=await image.metadata()
  if(!meta.format||!["jpeg","png","webp"].includes(meta.format)||meta.pages&&meta.pages>1)throw new Error("Unsupported image")
  return image.rotate().resize(1600,1600,{fit:"inside",withoutEnlargement:true}).webp({quality:82}).toBuffer()
}
