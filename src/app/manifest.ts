import type { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Pretty Little Picks",
    short_name: "Pretty Picks",
    description: "Pamper packs for resellers in South Africa",
    start_url: "/",
    display: "standalone",
    background_color: "#FFF8FB",
    theme_color: "#EC6A9C",
    icons: [
      { src: "/brand/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/brand/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
