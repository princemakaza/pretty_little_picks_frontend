import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import Box from "@mui/material/Box";
import { auth } from "@/auth";
import { LoginForm } from "@/components/admin/LoginForm";

export const metadata: Metadata = { title: "Admin login", robots: { index: false, follow: false } };

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  const session = await auth();
  if (session?.user?.role === "ADMIN") redirect("/admin");
  return (
    <Box
      sx={{
        minHeight: "100dvh",
        display: "grid",
        placeItems: "center",
        p: 2,
        background:
          "radial-gradient(600px 400px at 20% 10%, color-mix(in srgb, var(--mui-palette-primary-light) 70%, transparent), transparent), radial-gradient(600px 400px at 90% 90%, color-mix(in srgb, var(--mui-palette-accent-main) 50%, transparent), transparent), var(--mui-palette-background-default)",
      }}
    >
      <Suspense>
        <LoginForm />
      </Suspense>
    </Box>
  );
}
