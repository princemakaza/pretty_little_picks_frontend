import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

type Check = { ok: boolean; problem?: string; fix?: string; code?: string };

/** Explains in plain words why the database can't be used. Never returns secrets. */
function diagnose(err: unknown): Check {
  const e = err as { code?: string; message?: string; cause?: { code?: string; message?: string } };
  const code = e?.code ?? e?.cause?.code;
  const msg = `${e?.message ?? ""} ${e?.cause?.message ?? ""}`.toLowerCase();

  if (
    code === "P2021" ||
    (msg.includes("does not exist") && (msg.includes("table") || msg.includes("relation")))
  )
    return {
      ok: false,
      code,
      problem: "The database is reachable but has no tables yet.",
      fix: 'Run `DATABASE_URL="<hosted url>" npx prisma migrate deploy` and then `npm run db:seed` from your computer.',
    };
  if (msg.includes("password authentication failed") || code === "28P01" || code === "P1000")
    return {
      ok: false,
      code,
      problem: "The database rejected the username/password.",
      fix: "Copy the connection string again from Neon/Supabase into DATABASE_URL.",
    };
  if (msg.includes("enotfound") || msg.includes("getaddrinfo") || code === "ENOTFOUND")
    return {
      ok: false,
      code,
      problem: "The database host name in DATABASE_URL can't be found.",
      fix: "Check DATABASE_URL for typos.",
    };
  if (msg.includes("ssl") || msg.includes("tls"))
    return {
      ok: false,
      code,
      problem: "The database requires SSL.",
      fix: "Add `?sslmode=require` to the end of DATABASE_URL.",
    };
  if (
    msg.includes("timeout") ||
    msg.includes("econnrefused") ||
    msg.includes("connect") ||
    code === "ECONNREFUSED" ||
    code === "P1001" ||
    code === "P1002"
  )
    return {
      ok: false,
      code,
      problem: "Couldn't connect to the database.",
      fix: "Use the hosted database's connection string (Neon, or Supabase's *pooler* URL on port 6543). Local addresses like 127.0.0.1 don't work on Cloudflare.",
    };
  return {
    ok: false,
    code,
    problem: "Database error.",
    fix: "Check the Worker's logs in Cloudflare (Workers → your worker → Logs).",
  };
}

export async function GET() {
  const onWorkers = typeof navigator !== "undefined" && navigator.userAgent === "Cloudflare-Workers";
  const url = process.env.DATABASE_URL;
  const env = {
    DATABASE_URL: !!url,
    AUTH_SECRET: !!process.env.AUTH_SECRET,
    NEXT_PUBLIC_SITE_URL: !!process.env.NEXT_PUBLIC_SITE_URL,
    PAYFAST_MERCHANT_ID: !!process.env.PAYFAST_MERCHANT_ID,
    CLOUDINARY_CLOUD_NAME: !!process.env.CLOUDINARY_CLOUD_NAME,
  };

  let database: Check & { products?: number };
  if (!url) {
    database = {
      ok: false,
      problem: "DATABASE_URL is not set on the server.",
      fix: "Cloudflare → Workers → this worker → Settings → Variables and Secrets → add DATABASE_URL as a Secret, then redeploy.",
    };
  } else if (onWorkers && /@(localhost|127\.0\.0\.1|0\.0\.0\.0)[:/]/.test(url)) {
    database = {
      ok: false,
      problem: "DATABASE_URL points at your own computer (localhost).",
      fix: "Use the connection string of a hosted database (Neon or Supabase).",
    };
  } else {
    try {
      const products = await prisma.product.count();
      database = products
        ? { ok: true, products }
        : {
            ok: false,
            products,
            problem: "Connected, but there are no products.",
            fix: "Run `npm run db:seed` against the hosted database.",
          };
    } catch (err) {
      console.error("[health] database check failed:", err);
      database = diagnose(err);
    }
  }

  const ok = database.ok && env.AUTH_SECRET;
  return NextResponse.json(
    { ok, database, env },
    { status: ok ? 200 : 503, headers: { "Cache-Control": "no-store" } },
  );
}
