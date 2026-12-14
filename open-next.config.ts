import { defineCloudflareConfig } from "@opennextjs/cloudflare";

// Shop pages render on each request (see src/app/(site)/layout.tsx), so no
// incremental cache (R2/KV) is needed.
const config = defineCloudflareConfig({});

// `npm run build` runs the OpenNext build (so Cloudflare's default
// "npm run build" + "npx wrangler deploy" works), and OpenNext in turn runs
// the plain Next.js build below. Without this it would call `npm run build`
// again and loop.
config.buildCommand = "npm run build:next";

export default config;
