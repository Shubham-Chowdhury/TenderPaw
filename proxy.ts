import { NextRequest, NextResponse } from "next/server"

export function proxy(request: NextRequest) {
  const nonce = btoa(crypto.randomUUID())
  const dev = process.env.NODE_ENV === "development"
  const policy = [
    "default-src 'self'", "base-uri 'self'", "frame-ancestors 'none'", "object-src 'none'",
    "form-action 'self'", "img-src 'self' data: blob:", "font-src 'self'",
    "script-src 'self' 'nonce-" + nonce + "'" + (dev ? " 'unsafe-eval'" : ""),
    "style-src 'self' 'unsafe-inline'", "connect-src 'self'" + (dev ? " ws:" : "")
  ].join("; ")
  const headers = new Headers(request.headers)
  headers.set("x-nonce", nonce)
  headers.set("x-locale",request.nextUrl.pathname.startsWith("/as")?"as":"en")
  headers.set("Content-Security-Policy", policy)
  const response = NextResponse.next({request:{headers}})
  response.headers.set("Content-Security-Policy",policy)
  response.headers.set("Cache-Control","private, no-store")
  if(process.env.APP_ORIGIN?.startsWith("https://"))response.headers.set("Strict-Transport-Security","max-age=31536000")
  if (request.nextUrl.pathname.startsWith("/admin")) response.headers.set("X-Robots-Tag","noindex")
  return response
}
export const config = {matcher:["/((?!_next/static|_next/image|hero|fonts|favicon.ico|robots.txt|sitemap.xml).*)"]}
