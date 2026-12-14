import { defineCloudflareConfig } from "@opennextjs/cloudflare";

// Shop pages render on each request (see src/app/(site)/layout.tsx), so no
// incremental cache (R2/KV) is needed.
export default defineCloudflareConfig({});
