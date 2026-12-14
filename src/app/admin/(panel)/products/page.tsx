import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import AddRounded from "@mui/icons-material/AddRounded";
import { prisma } from "@/lib/prisma";
import { getSettings } from "@/lib/settings";
import { totalStock } from "@/lib/products";
import { effectiveStatus } from "@/lib/pricing";
import { ProductTable } from "@/components/admin/ProductTable";
import { LinkButton } from "@/components/common/Links";

export const metadata = { title: "Products" };

export default async function ProductsPage() {
  const [settings, products] = await Promise.all([
    getSettings(),
    prisma.product.findMany({
      include: {
        variants: { orderBy: { position: "asc" } },
        images: { orderBy: [{ isCover: "desc" }, { position: "asc" }], take: 1 },
      },
      orderBy: [{ position: "asc" }, { createdAt: "asc" }],
    }),
  ]);
  const rows = products.map((p) => ({
    id: p.id,
    name: p.name,
    slug: p.slug,
    priceCents: p.priceCents,
    moq: p.moq,
    status: p.status,
    shownAs: effectiveStatus(p.status, totalStock(p), settings.lowStockThreshold),
    stock: p.stock,
    totalStock: totalStock(p),
    image: p.images[0]?.url ?? null,
    variants: p.variants.map((v) => ({ id: v.id, name: v.name, colorHex: v.colorHex, stock: v.stock })),
  }));

  return (
    <Box>
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          mb: 3,
          gap: 2,
          flexWrap: "wrap",
        }}
      >
        <Typography variant="h2" component="h1">
          Products
        </Typography>
        <LinkButton href="/admin/products/new" variant="contained" startIcon={<AddRounded />}>
          New product
        </LinkButton>
      </Box>
      <ProductTable rows={rows} lowStockThreshold={settings.lowStockThreshold} />
    </Box>
  );
}
