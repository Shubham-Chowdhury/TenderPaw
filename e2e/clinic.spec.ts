import {test,expect} from "@playwright/test"
import AxeBuilder from "@axe-core/playwright"

test("public pages and mobile navigation",async({page})=>{
  await page.goto("/en")
  await expect(page.getByRole("heading",{level:1})).toContainText("family")
  for(const width of [320,360,390,768,1024,1440]){
    await page.setViewportSize({width,height:850})
    await page.evaluate(()=>document.fonts.ready)
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
    if(width===390){
      await page.getByText("Menu ☰").click()
      await expect(page.getByRole("navigation").first()).toBeVisible()
      await page.getByText("Menu ☰").click()
    }
  }
  const results=await new AxeBuilder({page}).withTags(["wcag2a","wcag2aa","wcag21aa","wcag22aa"]).analyze()
  expect(results.violations.map(v=>[v.id,v.nodes.map(n=>n.target)])).toEqual([])
})
test("staff access requires authentication",async({page,request})=>{
  await page.goto("/admin")
  await expect(page).toHaveURL(/admin\/login/)
  expect((await request.get("/api/admin/requests")).status()).toBe(401)
})
test("request a callback",async({page})=>{
  await page.goto("/en/appointments")
  await page.locator('[name=name]').fill("Integration Test")
  await page.locator('[name=phone]').fill("9000000000")
  await page.locator('[name=pet]').fill("Milo")
  await page.locator('[name=animal]').selectOption("Dog")
  await page.locator('[name=date]').fill(new Date(Date.now()+7*86400000).toISOString().slice(0,10))
  await page.locator('[name=time]').fill("12:30")
  await page.locator('[name=consent]').check()
  await page.getByRole("button",{name:"Send request"}).click()
  await expect(page.getByRole("status")).toContainText("Request received")
})
