import type { NextConfig } from "next";

// Absolute backend API base (including /api/v1). The browser only ever talks to
// this app's own origin -- requests to /api/v1/* are proxied to the backend here,
// which keeps the auth cookie first-party instead of cross-site.
const API_INTERNAL_URL = process.env.API_INTERNAL_URL;

const nextConfig: NextConfig = {
  output: "standalone",
  async rewrites() {
    if (!API_INTERNAL_URL) return [];
    return [
      {
        source: "/api/v1/:path*",
        destination: `${API_INTERNAL_URL}/:path*`,
      },
    ];
  },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "aymyogaschool.com" },
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "images.pexels.com" },
      { protocol: "https", hostname: "**.amazonaws.com" },
      { protocol: "https", hostname: "**.cloudfront.net" },
    ],
  },
  allowedDevOrigins: ["172.20.10.3"],
};

export default nextConfig;