"use client";
import { useEffect } from "react";
import Image from "next/image";
import NextLink from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import IconButton from "@mui/material/IconButton";
import Alert from "@mui/material/Alert";
import DeleteOutlineRounded from "@mui/icons-material/DeleteOutlineRounded";
import { QtyStepper } from "@/components/common/QtyStepper";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  refreshLines,
  removeItem,
  selectCartLines,
  selectMoqIssues,
  selectStockIssues,
  setQuantity,
} from "@/store/slices/cartSlice";
import { useGetProductsQuery } from "@/store/api";
import { minLineQuantity, isPurchasable } from "@/lib/pricing";
import { formatZAR } from "@/lib/money";
import { productHref } from "@/lib/products";

/** Applies current prices / stock to cart lines (e.g. after a price change or a colourway selling out) */
export function useCartRefresh(enabled = true) {
  const dispatch = useAppDispatch();
  const lines = useAppSelector(selectCartLines);
  const { data } = useGetProductsQuery(undefined, { skip: !enabled || lines.length === 0 });
  useEffect(() => {
    if (!data) return;
    dispatch(
      refreshLines(
        lines.map((l) => {
          const p = data.find((x) => x.id === l.productId);
          const v = p?.variants.find((x) => x.id === l.variantId);
          return {
            key: l.key,
            unitPriceCents: p?.priceCents ?? l.unitPriceCents,
            moq: p?.moq ?? l.moq,
            maxStock: v ? v.stock : (p?.stock ?? 0),
            available: !!p && isPurchasable(p.status) && (!l.variantId || !!v),
          };
        }),
      ),
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only re-run when fresh data arrives
  }, [data, dispatch]);
}

export function CartLines({ compact = false }: { compact?: boolean }) {
  const dispatch = useAppDispatch();
  const lines = useAppSelector(selectCartLines);
  const moqIssues = useAppSelector(selectMoqIssues);
  const stockIssues = useAppSelector(selectStockIssues);

  return (
    <Box>
      <Box component="ul" sx={{ listStyle: "none", m: 0, p: 0 }}>
        <AnimatePresence initial={false}>
          {lines.map((l) => {
            const min = minLineQuantity(lines, l.key, l.moq);
            const soldOut = l.maxStock <= 0;
            return (
              <motion.li
                key={l.key}
                layout
                initial={{ opacity: 0, x: 30 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -40, height: 0, marginBottom: 0 }}
                transition={{ type: "spring", stiffness: 380, damping: 32 }}
                style={{ marginBottom: 16 }}
              >
                <Box sx={{ display: "flex", gap: 2, alignItems: "flex-start" }}>
                  <Box
                    component={NextLink}
                    href={productHref(l.slug)}
                    sx={{
                      position: "relative",
                      width: compact ? 72 : 96,
                      height: compact ? 72 : 96,
                      borderRadius: 4,
                      overflow: "hidden",
                      flexShrink: 0,
                      bgcolor: "primary.light",
                    }}
                  >
                    <Image src={l.image} alt={l.name} fill sizes="96px" style={{ objectFit: "cover" }} />
                  </Box>
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Typography sx={{ fontWeight: 800, lineHeight: 1.3 }}>{l.name}</Typography>
                    {l.variantName && (
                      <Typography variant="body2" color="text.secondary">
                        Colourway: {l.variantName}
                      </Typography>
                    )}
                    <Typography variant="body2" color="text.secondary">
                      {formatZAR(l.unitPriceCents)} per pack
                    </Typography>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1, mt: 1, flexWrap: "wrap" }}>
                      <QtyStepper
                        size="small"
                        value={l.quantity}
                        min={min}
                        max={Math.max(min, l.maxStock)}
                        onChange={(q) => dispatch(setQuantity({ key: l.key, quantity: q }))}
                        label={`Quantity of ${l.name}${l.variantName ? ` ${l.variantName}` : ""}`}
                      />
                      <IconButton
                        aria-label={`Remove ${l.name}${l.variantName ? ` ${l.variantName}` : ""}`}
                        onClick={() => dispatch(removeItem(l.key))}
                        size="small"
                      >
                        <DeleteOutlineRounded fontSize="small" />
                      </IconButton>
                    </Box>
                    {soldOut && (
                      <Typography variant="body2" color="error.main" sx={{ mt: 0.5, fontWeight: 700 }}>
                        Sold out. Please remove this item.
                      </Typography>
                    )}
                  </Box>
                  <Typography sx={{ fontWeight: 800, color: "primary.main", whiteSpace: "nowrap" }}>
                    {formatZAR(l.quantity * l.unitPriceCents)}
                  </Typography>
                </Box>
              </motion.li>
            );
          })}
        </AnimatePresence>
      </Box>
      {moqIssues.map((i) => (
        <Alert key={i.productId} severity="warning" sx={{ mb: 1, borderRadius: 3 }}>
          <strong>{i.name}</strong> has a minimum of {i.moq} packs (mix colourways if you like). Add{" "}
          {i.moq - i.quantity} more.
        </Alert>
      ))}
      {stockIssues.length > 0 && (
        <Alert severity="error" sx={{ mb: 1, borderRadius: 3 }}>
          Some quantities are more than we have in stock. Please adjust before checkout.
        </Alert>
      )}
    </Box>
  );
}
