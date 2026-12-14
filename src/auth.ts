import NextAuth, { CredentialsSignin } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { headers } from "next/headers";
import { authConfig } from "./auth.config";
import { prisma } from "@/lib/prisma";
import { loginSchema } from "@/lib/validation";
import { rateLimit, resetRateLimit } from "@/lib/ratelimit";

// Real hash of a random string, compared when the email is unknown so timing stays similar.
// Precomputed so the server does no bcrypt work at start-up (matters on Cloudflare Workers).
const DUMMY_HASH = "$2b$10$ycmYzIgTVvHngBTOZ0Nf8uXtllQFb.JfSsJDMzh91rRpbCwMC/Pz2";

class RateLimited extends CredentialsSignin {
  code = "rate_limited";
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      credentials: { email: {}, password: {} },
      async authorize(raw) {
        const parsed = loginSchema.safeParse(raw);
        if (!parsed.success) return null;
        const { email, password } = parsed.data;

        const h = await headers();
        const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
        // 5 attempts per 15 min per email+IP, and 20 per IP overall
        const [byUser, byIp] = await Promise.all([
          rateLimit(`login:${email}:${ip}`, 5, 15 * 60_000),
          rateLimit(`login-ip:${ip}`, 20, 15 * 60_000),
        ]);
        if (!byUser.ok || !byIp.ok) throw new RateLimited();

        const user = await prisma.user.findUnique({ where: { email } });
        // Compare against a dummy hash when user is missing to keep timing similar
        const ok = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_HASH);
        if (!user || !ok || user.role !== "ADMIN") return null;

        await resetRateLimit(`login:${email}:${ip}`);
        return { id: user.id, email: user.email, name: user.name, role: user.role };
      },
    }),
  ],
});

/** Use at the top of every admin server action / route handler */
export async function requireAdmin() {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") throw new Error("Unauthorised");
  return session;
}
