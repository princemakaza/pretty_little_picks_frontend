import "server-only";
import { PrismaClient } from "@/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

function createClient() {
  const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
  return new PrismaClient({ adapter });
}

const isWorkers = typeof navigator !== "undefined" && navigator.userAgent === "Cloudflare-Workers";

/**
 * Cloudflare Workers cannot reuse a database socket opened by another request,
 * so on Workers each request gets its own client (keyed by the request's
 * execution context). In Node (local dev, `next start`) one client is shared.
 */
const perRequest = new WeakMap<object, PrismaClient>();
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

function currentClient(): PrismaClient {
  if (isWorkers) {
    // Symbol set by @opennextjs/cloudflare for the current request
    const ctx = (globalThis as Record<symbol, { ctx?: object } | undefined>)[
      Symbol.for("__cloudflare-context__")
    ]?.ctx;
    if (ctx) {
      let client = perRequest.get(ctx);
      if (!client) {
        client = createClient();
        perRequest.set(ctx, client);
      }
      return client;
    }
    return createClient();
  }
  globalForPrisma.prisma ??= createClient();
  return globalForPrisma.prisma;
}

export const prisma: PrismaClient = new Proxy({} as PrismaClient, {
  get(_target, prop) {
    const client = currentClient();
    const value = Reflect.get(client, prop, client);
    return typeof value === "function" ? value.bind(client) : value;
  },
});
