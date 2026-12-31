import sharp from "sharp"

export async function imageUpload(file:File,alt:string,rights:string){
  if(!file.size||file.size>4*1024*1024||!alt.trim()||!rights.trim())throw new Error("Image, description and consent reference required")
  const bytes=Buffer.from(await file.arrayBuffer())
  const jpeg=bytes.subarray(0,3).equals(Buffer.from([255,216,255]))
  const png=bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]))
  const webp=bytes.toString("ascii",0,4)==="RIFF"&&bytes.toString("ascii",8,12)==="WEBP"
  if(!jpeg&&!png&&!webp)throw new Error("Unsupported image")
  const image=sharp(bytes,{limitInputPixels:16000000,failOn:"warning"})
  const meta=await image.metadata()
  if(!meta.format||!["jpeg","png","webp"].includes(meta.format)||meta.pages&&meta.pages>1)throw new Error("Unsupported image")
  return image.rotate().resize(1600,1600,{fit:"inside",withoutEnlargement:true}).webp({quality:82}).toBuffer()
}
