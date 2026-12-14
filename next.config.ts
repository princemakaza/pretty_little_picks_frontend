import type { NextConfig } from "next";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(self)" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
];

// Turbopack's loader for Prisma's .wasm engine uses a dynamic path, which makes
// file tracing pull in the whole project. Leave out build-only tooling so the
// Cloudflare Worker stays under the upload size limit.
const traceExcludes = [
  "node_modules/prisma/**",
  "node_modules/@prisma/engines/**",
  "node_modules/@prisma/studio-core/**",
  "node_modules/@prisma/dev/**",
  "node_modules/@prisma/query-plan-executor/**",
  "node_modules/@prisma/client/runtime/*{mysql,sqlite,sqlserver,cockroachdb}*",
  "node_modules/@prisma/client/runtime/query_compiler_small_bg*",
  "node_modules/@electric-sql/**",
  "node_modules/wrangler/**",
  "node_modules/workerd/**",
  "node_modules/miniflare/**",
  "node_modules/@cloudflare/**",
  "node_modules/@opennextjs/**",
  "node_modules/@next/swc-*/**",
  "node_modules/@next/safe-image-optimization-*/**",
  "node_modules/@rolldown/**",
  "node_modules/rolldown/**",
  "node_modules/esbuild/**",
  "node_modules/@esbuild/**",
  "node_modules/lightningcss*/**",
  "node_modules/@ast-grep/**",
  "node_modules/typescript/**",
  "node_modules/@img/**",
  "node_modules/sharp/**",
  "node_modules/@playwright/**",
  "node_modules/playwright*/**",
  "node_modules/vitest/**",
  "node_modules/@vitest/**",
  "node_modules/vite/**",
  "node_modules/eslint*/**",
  "node_modules/@typescript-eslint/**",
  "node_modules/prettier/**",
  "node_modules/tsx/**",
  "src/generated/prisma-node/**",
  "_source_assets/**",
  "tests/**",
  ".open-next/**",
  ".wrangler/**",
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  outputFileTracingExcludes: { "*": traceExcludes },
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [{ protocol: "https", hostname: "res.cloudinary.com" }],
  },
  experimental: {
    optimizePackageImports: ["@mui/material", "@mui/icons-material", "framer-motion"],
    serverActions: { bodySizeLimit: "2mb" },
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
