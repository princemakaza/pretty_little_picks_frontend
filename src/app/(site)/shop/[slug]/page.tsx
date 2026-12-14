import type { Metadata } from "next";
import { NavLink } from "@/components/common/Links";
import { notFound } from "next/navigation";
import Container from "@mui/material/Container";
import Breadcrumbs from "@mui/material/Breadcrumbs";
import Typography from "@mui/material/Typography";
import Box from "@mui/material/Box";
import { ProductDetail } from "@/components/product/ProductDetail";
import { ProductCard } from "@/components/shop/ProductCard";
import { Reveal } from "@/components/motion/Reveal";
import { getPublicProductBySlug, getPublicProducts } from "@/lib/products";
import { prisma } from "@/lib/prisma";
import { siteUrl } from "@/lib/site";
import { centsToDecimalString } from "@/lib/money";

export const revalidate = 60;

export async function generateStaticParams() {
  try {
    const rows = await prisma.product.findMany({
      where: { status: { not: "HIDDEN" } },
      select: { slug: true },
    });
    return rows.map((r) => ({ slug: r.slug }));
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = await getPublicProductBySlug(slug);
  if (!p) return { title: "Pack not found" };
  const row = await prisma.product.findUnique({
    where: { slug },
    select: { seoTitle: true, seoDescription: true },
  });
  const title = row?.seoTitle || p.name;
  const description = row?.seoDescription || p.shortDescription;
  return {
    title,
    description,
    alternates: { canonical: `/shop/${p.slug}` },
    openGraph: {
      title,
      description,
      images: p.images[0] ? [{ url: p.images[0].url, alt: p.images[0].alt }] : undefined,
    },
  };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await getPublicProductBySlug(slug);
  if (!product) notFound();
  const others = (await getPublicProducts()).filter((p) => p.id !== product.id).slice(0, 3);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.shortDescription,
    image: product.images.map((i) => siteUrl(i.url)),
    brand: { "@type": "Brand", name: "Pretty Little Picks" },
    sku: product.slug,
    offers: {
      "@type": "Offer",
      url: siteUrl(`/shop/${product.slug}`),
      priceCurrency: "ZAR",
      price: centsToDecimalString(product.priceCents),
      eligibleQuantity: { "@type": "QuantitativeValue", minValue: product.moq, unitText: "packs" },
      availability:
        product.status === "IN_STOCK" || product.status === "LOW_STOCK"
          ? "https://schema.org/InStock"
          : product.status === "COMING_SOON"
            ? "https://schema.org/PreOrder"
            : "https://schema.org/OutOfStock",
      seller: { "@type": "Organization", name: "Pretty Little Picks" },
      areaServed: "ZA",
    },
  };

  return (
    <Container maxWidth="lg" sx={{ pt: { xs: 3, md: 5 } }}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <Breadcrumbs aria-label="Breadcrumb" sx={{ mb: 3 }}>
        <NavLink href="/" color="text.secondary">
          Home
        </NavLink>
        <NavLink href="/shop" color="text.secondary">
          Shop
        </NavLink>
        <Typography color="text.primary" sx={{ fontWeight: 700 }}>
          {product.name}
        </Typography>
      </Breadcrumbs>
      <ProductDetail product={product} />

      {others.length > 0 && (
        <Box component="section" sx={{ mt: { xs: 10, md: 14 } }} aria-labelledby="more-title">
          <Reveal>
            <Typography id="more-title" variant="h2" sx={{ mb: 4 }}>
              More packs to mix in
            </Typography>
          </Reveal>
          <Box
            sx={{
              display: "grid",
              gap: 3,
              gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)", md: "repeat(3, 1fr)" },
            }}
          >
            {others.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </Box>
        </Box>
      )}
    </Container>
  );
}
