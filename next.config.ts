import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Cloudflare Pages serves this directory as files. No Node server.
  output: "export",
  images: { unoptimized: true },
  devIndicators: false,
};

export default nextConfig;
