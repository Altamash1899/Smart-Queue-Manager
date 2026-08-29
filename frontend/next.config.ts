import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Hide the floating dev-tools badge (black circle) shown by `next dev`
  devIndicators: false,
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: "http://localhost:8080/api/:path*",
      },
    ];
  },
};

export default nextConfig;
