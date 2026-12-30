import {defineConfig} from "@playwright/test"
export default defineConfig({
  testDir:"./e2e",workers:1,timeout:150000,expect:{timeout:30000},
  use:{baseURL:process.env.APP_ORIGIN||"http://127.0.0.1:3100",launchOptions:{executablePath:process.env.CHROME_PATH}},
  projects:process.env.CHROME_PATH?[{name:"chrome",use:{browserName:"chromium"}}]:["chromium","firefox","webkit"].map(browserName=>({name:browserName,use:{browserName:browserName as "chromium"|"firefox"|"webkit"}}))
})
