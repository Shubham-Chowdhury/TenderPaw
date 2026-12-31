const nextConfig = {
  poweredByHeader: false,
  webpack(config) { config.cache = false; return config },
  output: "standalone",
  experimental: {cpus: 2,serverActions:{bodySizeLimit:"5mb"}},
  async headers() {
    return [{source:"/:path*",headers:[
      {key:"X-Content-Type-Options",value:"nosniff"},
      {key:"X-Frame-Options",value:"DENY"},
      {key:"Referrer-Policy",value:"strict-origin-when-cross-origin"},
      {key:"Permissions-Policy",value:"camera=(), microphone=(), geolocation=()"}
    ]}]
  }
}

export default nextConfig
