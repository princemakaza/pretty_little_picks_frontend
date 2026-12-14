import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma-node/client";

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });

const BAG = "Packed in a clear resealable bag, ready to resell.";

async function main() {
  // ── Admin (parent / guardian) ─────────────────────────────
  const email = process.env.ADMIN_EMAIL?.toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password) throw new Error("Set ADMIN_EMAIL and ADMIN_PASSWORD in .env before seeding");
  if (password.length < 10) throw new Error("ADMIN_PASSWORD must be at least 10 characters");
  await prisma.user.upsert({
    where: { email },
    update: {},
    create: {
      email,
      name: process.env.ADMIN_NAME ?? "Admin",
      passwordHash: await bcrypt.hash(password, 12),
      role: "ADMIN",
    },
  });

  // ── Categories ────────────────────────────────────────────
  const cat = async (name: string, slug: string, position: number) =>
    prisma.category.upsert({ where: { slug }, update: { name, position }, create: { name, slug, position } });
  const tissue = await cat("Tissue packs", "tissue-packs", 0);
  const hair = await cat("Hair packs", "hair-packs", 1);
  const fragrance = await cat("Fragrance packs", "fragrance-packs", 2);

  // ── Products ──────────────────────────────────────────────
  const upsertProduct = async (data: {
    slug: string;
    name: string;
    shortDescription: string;
    description: string;
    priceCents: number;
    moq: number;
    inside: string[];
    categoryId: string;
    featured: boolean;
    stock: number;
    position: number;
    images: { url: string; alt: string }[];
    variants: { name: string; colorHex: string; imageUrl: string | null; stock: number }[];
  }) => {
    const existing = await prisma.product.findUnique({ where: { slug: data.slug } });
    if (existing) {
      console.log(`  • ${data.name} already exists, skipping`);
      return;
    }
    await prisma.product.create({
      data: {
        slug: data.slug,
        name: data.name,
        shortDescription: data.shortDescription,
        description: data.description,
        priceCents: data.priceCents,
        moq: data.moq,
        inside: data.inside,
        categoryId: data.categoryId,
        featured: data.featured,
        stock: data.stock,
        position: data.position,
        status: "IN_STOCK",
        seoTitle: `${data.name}: wholesale pamper pack for resellers`,
        seoDescription: data.shortDescription,
        images: { create: data.images.map((img, i) => ({ ...img, position: i, isCover: i === 0 })) },
        variants: { create: data.variants.map((v, i) => ({ ...v, position: i })) },
      },
    });
    console.log(`  ✓ ${data.name}`);
  };

  await upsertProduct({
    slug: "normal-tissue-pack",
    name: "Normal Tissue Pack",
    shortDescription:
      "Our bestseller: lotion, tissues, wipes, gloss, balm and two hair ribbons in one pretty bag.",
    description: `Everything a girl needs in her handbag, in one pretty little pack. Each Normal Tissue Pack has a hand lotion, a mini tissue pack (8 pcs), mini wipes, lip gloss, lip balm and two hair ribbons. ${BAG}\n\nAvailable in five colourways. Mix and match colours to reach the minimum order of 6 packs.`,
    priceCents: 3000,
    moq: 6,
    inside: ["Hand lotion", "Mini tissue (8 pcs)", "Mini wipes", "Lip gloss", "Lip balm", "2× hair ribbons"],
    categoryId: tissue.id,
    featured: true,
    stock: 0,
    position: 0,
    images: [
      {
        url: "/products/normal-tissue-pink.jpg",
        alt: "Normal Tissue Pack in pink with lip balm, gloss, wipes, tissues, lotion and hair ribbons",
      },
      { url: "/products/lifestyle-flatlay.jpg", alt: "Flat lay of everything inside a Normal Tissue Pack" },
      { url: "/products/lifestyle-studio.jpg", alt: "Normal Tissue Pack in its clear resealable bag" },
    ],
    variants: [
      { name: "Pink", colorHex: "#EC6A9C", imageUrl: "/products/normal-tissue-pink.jpg", stock: 36 },
      { name: "Blue", colorHex: "#3B6FD8", imageUrl: "/products/normal-tissue-blue.jpg", stock: 30 },
      {
        name: "Yellow / Brown",
        colorHex: "#E2B33C",
        imageUrl: "/products/normal-tissue-yellow.jpg",
        stock: 24,
      },
      { name: "Purple", colorHex: "#A866B4", imageUrl: "/products/normal-tissue-purple.jpg", stock: 30 },
      { name: "Green", colorHex: "#4CAF50", imageUrl: "/products/normal-tissue-green.jpg", stock: 10 },
    ],
  });

  await upsertProduct({
    slug: "scrunchie-pack",
    name: "Scrunchie Pack",
    shortDescription:
      "Hand lotion, mini wipes, a soft scrunchie, lip gloss and lip balm. Cute and practical.",
    description: `A sweet everyday pack with a hand lotion, mini wipes, a soft scrunchie, lip gloss and lip balm. ${BAG}\n\nA great add-on for school tuck shops, birthday party favours and gift baskets.`,
    priceCents: 3000,
    moq: 6,
    inside: ["Hand lotion", "Mini wipes", "Scrunchie", "Lip gloss", "Lip balm"],
    categoryId: hair.id,
    featured: true,
    stock: 60,
    position: 1,
    images: [{ url: "/products/scrunchie-pack.jpg", alt: "Illustration of the Scrunchie Pack contents" }],
    variants: [],
  });

  await upsertProduct({
    slug: "perfume-pack",
    name: "Perfume Pack",
    shortDescription: "Hand lotion, a 30 ml perfume, mini wipes and lip gloss: our most giftable pack.",
    description: `Our most giftable pack: hand lotion, a 30 ml perfume, mini wipes and lip gloss. ${BAG}\n\nPopular for Mother's Day, Valentine's Day and year-end gifting. Resellers love the higher price point.`,
    priceCents: 4000,
    moq: 6,
    inside: ["Hand lotion", "Perfume (30 ml)", "Mini wipes", "Lip gloss"],
    categoryId: fragrance.id,
    featured: true,
    stock: 48,
    position: 2,
    images: [{ url: "/products/perfume-pack.jpg", alt: "Illustration of the Perfume Pack contents" }],
    variants: [],
  });

  console.log("✦ Seed complete");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
