import next from "eslint-config-next/core-web-vitals"
import ts from "eslint-config-next/typescript"
const eslintConfig = [...next,...ts,{ignores:[".agents/**",".local/**",".browsers/**",".npm-cache/**",".tmp/**","playwright-report/**","test-results/**"]}]

export default eslintConfig
