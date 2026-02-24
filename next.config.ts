import type { NextConfig } from "next";
import { config } from "dotenv";

config();

const nextConfig: NextConfig = {
  // Do NOT force a remote asset prefix in production; it breaks local `npm start`
  // because chunks point to the remote domain and 404. If you need a CDN/domain
  // prefix, set ASSET_PREFIX in the environment explicitly.
  assetPrefix: process.env.ASSET_PREFIX || undefined,
  images: {
    remotePatterns: [
      {
        protocol: "http",
        hostname: "localhost"
      },
     {
        protocol: "https",
        hostname: "bundui-images.netlify.app",
      },
      {
        protocol: "https",
        hostname: "appendix-crm-api.jurl.in",
      },
    ]
  }
};

export default nextConfig;
