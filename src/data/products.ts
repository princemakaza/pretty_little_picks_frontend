// ─────────────────────────────────────────────────────────────
//  PRODUCTS: edit this file to change what the shop shows.
//
//  • Prices are in cents: R30.00 → 3000.
//  • status: "IN_STOCK" | "OUT_OF_STOCK" | "COMING_SOON" | "HIDDEN"
//    ("Low stock" is shown automatically when stock ≤ lowStockThreshold
//    in src/data/settings.ts).
//  • Products with colourways use the stock of each colourway.
//  • Images live in /public/products. Add a photo there and point to it.
//  Save, commit and push: Cloudflare rebuilds the site automatically.
// ─────────────────────────────────────────────────────────────
import type { ProductStatus } from "@/lib/types";

export type ProductData = {
  slug: string;
  name: string;
  shortDescription: string;
  description: string;
  priceCents: number;
  moq: number;
  inside: string[];
  category: { name: string; slug: string };
  featured: boolean;
  status: ProductStatus;
  /** Stock for products without colourways */
  stock: number;
  seoTitle?: string;
  seoDescription?: string;
  images: { url: string; alt: string }[];
  variants: { id: string; name: string; colorHex: string; imageUrl: string | null; stock: number }[];
};

export const CATEGORIES = [
  { name: "Tissue packs", slug: "tissue-packs" },
  { name: "Hair packs", slug: "hair-packs" },
  { name: "Fragrance packs", slug: "fragrance-packs" },
];

const BAG = "Packed in a clear resealable bag, ready to resell.";

export const PRODUCTS: ProductData[] = [
  {
    slug: "normal-tissue-pack",
    name: "Normal Tissue Pack",
    shortDescription:
      "Our bestseller: lotion, tissues, wipes, gloss, balm and two hair ribbons in one pretty bag.",
    description: `Everything a girl needs in her handbag, in one pretty little pack. Each Normal Tissue Pack has a hand lotion, a mini tissue pack (8 pcs), mini wipes, lip gloss, lip balm and two hair ribbons. ${BAG}\n\nAvailable in five colourways. Mix and match colours to reach the minimum order of 6 packs.`,
    priceCents: 3000,
    moq: 6,
    inside: ["Hand lotion", "Mini tissue (8 pcs)", "Mini wipes", "Lip gloss", "Lip balm", "2× hair ribbons"],
    category: CATEGORIES[0],
    featured: true,
    status: "IN_STOCK",
    stock: 0,
    images: [
      {
        url: "/products/normal-tissue-pink.jpg",
        alt: "Normal Tissue Pack in pink with lip balm, gloss, wipes, tissues, lotion and hair ribbons",
      },
      { url: "/products/lifestyle-flatlay.jpg", alt: "Flat lay of everything inside a Normal Tissue Pack" },
      { url: "/products/lifestyle-studio.jpg", alt: "Normal Tissue Pack in its clear resealable bag" },
    ],
    variants: [
      {
        id: "pink",
        name: "Pink",
        colorHex: "#EC6A9C",
        imageUrl: "/products/normal-tissue-pink.jpg",
        stock: 36,
      },
      {
        id: "blue",
        name: "Blue",
        colorHex: "#3B6FD8",
        imageUrl: "/products/normal-tissue-blue.jpg",
        stock: 30,
      },
      {
        id: "yellow-brown",
        name: "Yellow / Brown",
        colorHex: "#E2B33C",
        imageUrl: "/products/normal-tissue-yellow.jpg",
        stock: 24,
      },
      {
        id: "purple",
        name: "Purple",
        colorHex: "#A866B4",
        imageUrl: "/products/normal-tissue-purple.jpg",
        stock: 30,
      },
      {
        id: "green",
        name: "Green",
        colorHex: "#4CAF50",
        imageUrl: "/products/normal-tissue-green.jpg",
        stock: 10,
      },
    ],
  },
  {
    slug: "scrunchie-pack",
    name: "Scrunchie Pack",
    shortDescription:
      "Hand lotion, mini wipes, a soft scrunchie, lip gloss and lip balm. Cute and practical.",
    description: `A sweet everyday pack with a hand lotion, mini wipes, a soft scrunchie, lip gloss and lip balm. ${BAG}\n\nA great add-on for school tuck shops, birthday party favours and gift baskets.`,
    priceCents: 3000,
    moq: 6,
    inside: ["Hand lotion", "Mini wipes", "Scrunchie", "Lip gloss", "Lip balm"],
    category: CATEGORIES[1],
    featured: true,
    status: "IN_STOCK",
    stock: 60,
    images: [{ url: "/products/scrunchie-pack.jpg", alt: "Illustration of the Scrunchie Pack contents" }],
    variants: [],
  },
  {
    slug: "perfume-pack",
    name: "Perfume Pack",
    shortDescription: "Hand lotion, a 30 ml perfume, mini wipes and lip gloss: our most giftable pack.",
    description: `Our most giftable pack: hand lotion, a 30 ml perfume, mini wipes and lip gloss. ${BAG}\n\nPopular for Mother's Day, Valentine's Day and year-end gifting. Resellers love the higher price point.`,
    priceCents: 4000,
    moq: 6,
    inside: ["Hand lotion", "Perfume (30 ml)", "Mini wipes", "Lip gloss"],
    category: CATEGORIES[2],
    featured: true,
    status: "IN_STOCK",
    stock: 48,
    images: [{ url: "/products/perfume-pack.jpg", alt: "Illustration of the Perfume Pack contents" }],
    variants: [],
  },
];
