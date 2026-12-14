import Box from "@mui/material/Box";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { AnnouncementBar } from "@/components/layout/AnnouncementBar";
import { CartDrawer } from "@/components/layout/CartDrawer";
import { WhatsAppFab } from "@/components/layout/WhatsAppFab";
import { Toaster } from "@/components/layout/Toaster";
import { FlyToCartProvider } from "@/components/motion/FlyToCart";
import { SiteSettingsProvider } from "@/components/common/SiteSettingsContext";
import { getSettings, publicSettings } from "@/lib/settings";

// Pages read products/settings from the database on each request, so the
// build needs no database and admin edits show up immediately.
export const dynamic = "force-dynamic";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSettings();
  return (
    <SiteSettingsProvider value={publicSettings(settings)}>
      <FlyToCartProvider>
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        {settings.announcementEnabled && settings.announcement && (
          <AnnouncementBar text={settings.announcement} />
        )}
        <Header />
        <Box component="main" id="main" tabIndex={-1} sx={{ outline: "none", minHeight: "60vh" }}>
          {children}
        </Box>
        <Footer settings={settings} />
        <CartDrawer />
        <WhatsAppFab />
        <Toaster />
      </FlyToCartProvider>
    </SiteSettingsProvider>
  );
}
