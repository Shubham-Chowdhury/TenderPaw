import { describe, expect, it } from "vitest"
import { parseRequest, canMove, inHours } from "../lib/requests"

const visit = {
  name: "Asha", phone: "60268 25530", pet: "Milo", animal: "Dog",
  service: "", date: "2030-03-15", time: "10:00", consent: "yes",
  key: "12345678-1234-4123-8123-123456789abc"
}
const now = new Date("2030-03-14T20:00:00Z")
describe("reception requests", () => {
  it("normalizes contact details and converts IST to UTC", () => {
    const data = parseRequest(visit, "appointment", now)
    expect(data.phone).toBe("+916026825530")
    expect(data.preferred?.toISOString()).toBe("2030-03-15T04:30:00.000Z")
  })
  it("rejects invalid calendar days, past visits, spam and missing consent", () => {
    for (const patch of [{date:"2030-02-30"},{date:"2030-03-14"},{consent:""},
      {phone:"123"},{message:"x".repeat(501)},{website:"spam"},{time:"25:00"}]) {
      expect(() => parseRequest({...visit,...patch},"appointment",now)).toThrow()
    }
  })
  it("accepts general contact without pet details", () => {
    const {name,phone,consent,key} = visit
    expect(parseRequest({name,phone,consent,key,message:"Directions?"},"contact",now).preferred).toBeNull()
  })
  it("respects closing times and holiday overrides", () => {
    expect(inHours("10:00","10:00","20:00")).toBe(true)
    expect(inHours("20:00","10:00","20:00")).toBe(false)
    expect(inHours("12:00",null,null)).toBe(false)
  })
  it("requires explicit confirmation and prevents reopening terminal requests", () => {
    expect(canMove("received","confirmed")).toBe(true)
    expect(canMove("received","completed")).toBe(false)
    expect(canMove("cancelled","confirmed")).toBe(false)
    expect(canMove("confirmed","completed")).toBe(true)
  })
})
