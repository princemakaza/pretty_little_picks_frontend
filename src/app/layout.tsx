import type { Metadata, Viewport } from "next";
import InitColorSchemeScript from "@mui/material/InitColorSchemeScript";
import ThemeRegistry from "@/theme/ThemeRegistry";
import StoreProvider from "@/store/StoreProvider";
import { fontBody, fontDisplay } from "@/theme/fonts";
import { SITE_DESCRIPTION, SITE_NAME, SITE_TAGLINE, siteUrl } from "@/lib/site";
import { getSettings } from "@/lib/settings";
import { founderFirstName, jsonLdHtml, organizationJsonLd, websiteJsonLd } from "@/lib/seo";
import "./globals.css";

const founder = founderFirstName(getSettings());

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: { default: `${SITE_NAME}: Pamper packs for resellers`, template: `%s · ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: [
    "pamper packs",
    "resellers",
    "wholesale",
    "South Africa",
    "gift packs",
    "side hustle",
    "Pretty Little Picks",
    "pamper packs wholesale South Africa",
    "resell pamper packs",
    "young entrepreneur South Africa",
    ...(founder ? [founder, `${founder} Pretty Little Picks`, `${founder} founder`] : []),
  ],
  ...(founder ? { authors: [{ name: founder }], creator: founder } : {}),
  publisher: SITE_NAME,
  category: "shopping",
  robots: { index: true, follow: true, "max-image-preview": "large" },
  formatDetection: { telephone: false },
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    locale: "en_ZA",
    title: `${SITE_NAME}: ${SITE_TAGLINE}`,
    description: SITE_DESCRIPTION,
    images: [{ url: "/og.png", width: 1200, height: 630, alt: `${SITE_NAME}: ${SITE_TAGLINE}` }],
  },
  twitter: { card: "summary_large_image", images: ["/og.png"] },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FFF8FB" },
    { media: "(prefers-color-scheme: dark)", color: "#1A1220" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-ZA" suppressHydrationWarning className={`${fontDisplay.variable} ${fontBody.variable}`}>
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={jsonLdHtml(organizationJsonLd(getSettings()))}
        />
        <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdHtml(websiteJsonLd())} />
        <InitColorSchemeScript attribute="class" defaultMode="system" />
        <ThemeRegistry>
          <StoreProvider>{children}</StoreProvider>
        </ThemeRegistry>
      </body>
    </html>
  );
}
