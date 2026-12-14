import type { NextConfig } from "next";

// Fully static site: `next build` writes plain HTML/CSS/JS to ./out, which
// Cloudflare serves as static assets (see wrangler.jsonc). Security headers
// live in public/_headers because static exports can't set headers.
const nextConfig: NextConfig = {
  output: "export",
  poweredByHeader: false,
  images: {
    // No image server in a static site. Photos in /public are already
    // resized and compressed by `npm run assets`.
    unoptimized: true,
  },
  experimental: {
    optimizePackageImports: ["@mui/material", "@mui/icons-material", "framer-motion"],
  },
};

export default nextConfig;
