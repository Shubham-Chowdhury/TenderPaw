import {expect,it} from "vitest"
import {imageUpload} from "../lib/media"
import sharp from "sharp"

it("rejects invalid formats and missing permissions",async()=>{
  await expect(imageUpload(new File(["not an image"],"pet.jpg"),"A dog","release")).rejects.toThrow()
  await expect(imageUpload(new File(["content"],"pet.jpg"),"A dog","")).rejects.toThrow()
})
it("rejects oversized files and images exceeding the pixel budget",async()=>{
  await expect(imageUpload(new File([new Uint8Array(4*1024*1024+1)],"large.png"),"Pet","release")).rejects.toThrow()
  const bytes=await sharp({create:{width:4001,height:4001,channels:3,background:"white"}}).png().toBuffer()
  await expect(imageUpload(new File([new Uint8Array(bytes)],"large.png"),"Pet","release")).rejects.toThrow()
})
it("re-encodes the image and strips metadata",async()=>{
  const bytes=await sharp({create:{width:1800,height:1000,channels:3,background:"white"}}).withMetadata().jpeg().toBuffer()
  const media=await imageUpload(new File([new Uint8Array(bytes)],"photo.jpg"),"Pet","release")
  const meta=await sharp(media).metadata()
  expect(meta.format).toBe("webp")
  expect(meta.width).toBe(1600)
  expect(meta.exif).toBeUndefined()
})
