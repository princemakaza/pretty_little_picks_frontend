import "dotenv/config";
import { defineConfig } from "prisma/config";

// `prisma generate` (run on install / build) does not need a database, so CI
// builds such as Cloudflare's work without DATABASE_URL. Commands that talk to
// the database (migrate, seed, studio) still need the real URL in the env.
export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    url: process.env.DATABASE_URL ?? "postgresql://placeholder:placeholder@localhost:5432/placeholder",
  },
});
