"use client";
import { createContext, useContext } from "react";
import type { PublicSettings } from "@/lib/settings";

const Ctx = createContext<PublicSettings | null>(null);

export function SiteSettingsProvider({
  value,
  children,
}: {
  value: PublicSettings;
  children: React.ReactNode;
}) {
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useSiteSettings(): PublicSettings {
  const v = useContext(Ctx);
  if (!v) throw new Error("useSiteSettings must be used inside SiteSettingsProvider");
  return v;
}
