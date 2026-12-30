import next from "eslint-config-next/core-web-vitals"
import ts from "eslint-config-next/typescript"
export default [...next,...ts,{files:["app/[[]locale]/[[...path]]/page.tsx"],rules:{"@next/next/no-img-element":"off"}},{ignores:[".local/**",".browsers/**",".npm-cache/**",".tmp/**","playwright-report/**","test-results/**"]}]
