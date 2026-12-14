"use client";
import { useMemo } from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import Box from "@mui/material/Box";
import Chip from "@mui/material/Chip";
import FormControlLabel from "@mui/material/FormControlLabel";
import Switch from "@mui/material/Switch";
import TextField from "@mui/material/TextField";
import MenuItem from "@mui/material/MenuItem";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import { ProductCard } from "./ProductCard";
import { useGetProductsQuery } from "@/store/api";
import { isPurchasable } from "@/lib/pricing";
import type { PublicProduct } from "@/lib/types";
import { LogoMark } from "@/components/common/Logo";

const SORTS = {
  featured: "Featured",
  "price-asc": "Price: low to high",
  "price-desc": "Price: high to low",
  name: "Name A–Z",
} as const;
type SortKey = keyof typeof SORTS;

export function ShopClient({
  initialProducts,
  categories,
}: {
  initialProducts: PublicProduct[];
  categories: { name: string; slug: string }[];
}) {
  // Pre-rendered list first; RTK Query serves the same data (swappable for a live API later).
  const { data } = useGetProductsQuery();
  const products = data ?? initialProducts;

  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const category = params.get("type") ?? "all";
  const inStock = params.get("inStock") === "1";
  const sort = (params.get("sort") as SortKey) in SORTS ? (params.get("sort") as SortKey) : "featured";

  const setParam = (key: string, value: string | null) => {
    const next = new URLSearchParams(params.toString());
    if (value === null) next.delete(key);
    else next.set(key, value);
    router.replace(`${pathname}${next.size ? `?${next}` : ""}`, { scroll: false });
  };

  const visible = useMemo(() => {
    let list = products.filter((p) => (category === "all" ? true : p.category?.slug === category));
    if (inStock) list = list.filter((p) => isPurchasable(p.status));
    const sorted = [...list];
    if (sort === "price-asc") sorted.sort((a, b) => a.priceCents - b.priceCents);
    if (sort === "price-desc") sorted.sort((a, b) => b.priceCents - a.priceCents);
    if (sort === "name") sorted.sort((a, b) => a.name.localeCompare(b.name));
    return sorted;
  }, [products, category, inStock, sort]);

  return (
    <Box>
      <Box
        sx={{
          display: "flex",
          flexWrap: "wrap",
          gap: 1.5,
          alignItems: "center",
          justifyContent: "space-between",
          mb: 4,
          p: 1.5,
          borderRadius: 5,
          border: 1,
          borderColor: "border",
          bgcolor: "background.paper",
        }}
      >
        <Box role="group" aria-label="Pack type" sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
          {[{ name: "All packs", slug: "all" }, ...categories].map((c) => {
            const active = category === c.slug;
            return (
              <Chip
                key={c.slug}
                label={c.name}
                clickable
                onClick={() => setParam("type", c.slug === "all" ? null : c.slug)}
                aria-pressed={active}
                sx={{
                  bgcolor: active ? "primary.main" : "transparent",
                  color: active ? "primary.contrastText" : "text.primary",
                  border: 1,
                  borderColor: active ? "primary.main" : "border",
                  "&:hover": { bgcolor: active ? "primary.main" : "primary.light" },
                }}
              />
            );
          })}
        </Box>
        <Box sx={{ display: "flex", gap: 2, alignItems: "center", flexWrap: "wrap" }}>
          <FormControlLabel
            control={
              <Switch
                checked={inStock}
                onChange={(e) => setParam("inStock", e.target.checked ? "1" : null)}
              />
            }
            label="In stock only"
            sx={{ m: 0, "& .MuiFormControlLabel-label": { fontWeight: 700 } }}
          />
          <TextField
            select
            size="small"
            label="Sort by"
            value={sort}
            onChange={(e) => setParam("sort", e.target.value === "featured" ? null : e.target.value)}
            sx={{ minWidth: 190 }}
            fullWidth={false}
          >
            {Object.entries(SORTS).map(([k, v]) => (
              <MenuItem key={k} value={k}>
                {v}
              </MenuItem>
            ))}
          </TextField>
        </Box>
      </Box>

      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }} aria-live="polite">
        Showing {visible.length} {visible.length === 1 ? "pack" : "packs"}
      </Typography>

      {visible.length === 0 ? (
        <Box sx={{ textAlign: "center", py: 8 }}>
          <LogoMark size={88} />
          <Typography variant="h5" component="p" sx={{ mt: 2 }}>
            No packs match those filters
          </Typography>
          <Typography color="text.secondary" sx={{ mt: 1, mb: 2 }}>
            Try another pack type, or switch off &ldquo;In stock only&rdquo;.
          </Typography>
          <Button variant="outlined" onClick={() => router.replace(pathname, { scroll: false })}>
            Clear filters
          </Button>
        </Box>
      ) : (
        <Box
          component={motion.ul}
          layout
          sx={{
            listStyle: "none",
            m: 0,
            p: 0,
            display: "grid",
            gap: { xs: 2.5, md: 3.5 },
            gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)", md: "repeat(3, 1fr)" },
          }}
        >
          <AnimatePresence mode="popLayout">
            {visible.map((p, i) => (
              <motion.li
                key={p.id}
                layout
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0, transition: { delay: i * 0.07, duration: 0.5 } }}
                exit={{ opacity: 0, scale: 0.95 }}
              >
                <ProductCard product={p} priority={i < 3} />
              </motion.li>
            ))}
          </AnimatePresence>
        </Box>
      )}
    </Box>
  );
}
