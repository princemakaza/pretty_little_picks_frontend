import Typography from "@mui/material/Typography";
import { prisma } from "@/lib/prisma";
import { getSettings } from "@/lib/settings";
import { ProductEditor } from "@/components/admin/ProductEditor";

export const metadata = { title: "New product" };

export default async function NewProductPage() {
  const [categories, settings] = await Promise.all([
    prisma.category.findMany({ orderBy: { position: "asc" } }),
    getSettings(),
  ]);
  return (
    <>
      <Typography variant="h2" component="h1" sx={{ mb: 3 }}>
        New product
      </Typography>
      <ProductEditor
        id={null}
        categories={categories.map((c) => ({ id: c.id, name: c.name }))}
        lowStockThreshold={settings.lowStockThreshold}
        initial={{
          name: "",
          slug: "",
          shortDescription: "",
          description: "",
          priceRands: 30,
          moq: 6,
          inside: [{ value: "Hand lotion" }],
          categoryId: "",
          featured: false,
          status: "HIDDEN",
          stock: 0,
          seoTitle: "",
          seoDescription: "",
          images: [],
          variants: [],
        }}
      />
    </>
  );
}
