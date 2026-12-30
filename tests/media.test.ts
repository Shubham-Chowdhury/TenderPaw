import {expect,it} from "vitest"
import {imageUpload} from "../lib/media"
import sharp from "sharp"

it("rejects invalid formats and missing permissions",async()=>{
  await expect(imageUpload(new File(["not an image"],"pet.jpg"),"A dog","release")).rejects.toThrow()
  await expect(imageUpload(new File(["content"],"pet.jpg"),"A dog","")).rejects.toThrow()
})
it("re-encodes the image and strips metadata",async()=>{
  const bytes=await sharp({create:{width:1800,height:1000,channels:3,background:"white"}}).withMetadata().jpeg().toBuffer()
  const media=await imageUpload(new File([new Uint8Array(bytes)],"photo.jpg"),"Pet","release")
  const meta=await sharp(media).metadata()
  expect(meta.format).toBe("webp")
  expect(meta.width).toBe(1600)
  expect(meta.exif).toBeUndefined()
})
