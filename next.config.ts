import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  agentRules: false,
  experimental: {
    agentFeedback: false,
    agentUpgrade: false,
  },
  cacheComponents: false,
  partialPrefetching: false,
  output: "export",
  // basePath: "/monograph",
  images: {
    unoptimized: true,
  },
  trailingSlash: true,
}

export default nextConfig
