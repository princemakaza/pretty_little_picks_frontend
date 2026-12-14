import { notFound } from "next/navigation";
import Typography from "@mui/material/Typography";
import { prisma } from "@/lib/prisma";
import { getSettings } from "@/lib/settings";
import { ProductEditor } from "@/components/admin/ProductEditor";

export const metadata = { title: "Edit product" };

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [p, categories, settings] = await Promise.all([
    prisma.product.findUnique({
      where: { id },
      include: {
        images: { orderBy: [{ isCover: "desc" }, { position: "asc" }] },
        variants: { orderBy: { position: "asc" } },
      },
    }),
    prisma.category.findMany({ orderBy: { position: "asc" } }),
    getSettings(),
  ]);
  if (!p) notFound();
  return (
    <>
      <Typography variant="h2" component="h1" sx={{ mb: 3 }}>
        {p.name}
      </Typography>
      <ProductEditor
        id={p.id}
        categories={categories.map((c) => ({ id: c.id, name: c.name }))}
        lowStockThreshold={settings.lowStockThreshold}
        initial={{
          name: p.name,
          slug: p.slug,
          shortDescription: p.shortDescription,
          description: p.description,
          priceRands: p.priceCents / 100,
          moq: p.moq,
          inside: p.inside.map((value) => ({ value })),
          categoryId: p.categoryId ?? "",
          featured: p.featured,
          status: p.status,
          stock: p.stock,
          seoTitle: p.seoTitle ?? "",
          seoDescription: p.seoDescription ?? "",
          images: p.images.map((i) => ({ url: i.url, alt: i.alt })),
          variants: p.variants.map((v) => ({
            id: v.id,
            name: v.name,
            colorHex: v.colorHex,
            imageUrl: v.imageUrl ?? "",
            stock: v.stock,
          })),
        }}
      />
    </>
  );
}
