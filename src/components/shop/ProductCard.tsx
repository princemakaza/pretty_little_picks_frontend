"use client";
import { useRef, useState } from "react";
import Image from "next/image";
import NextLink from "next/link";
import { motion } from "framer-motion";
import Box from "@mui/material/Box";
import Card from "@mui/material/Card";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import AddShoppingCartRounded from "@mui/icons-material/AddShoppingCartRounded";
import { StatusChip } from "@/components/common/StatusChip";
import { formatZAR } from "@/lib/money";
import { productHref } from "@/lib/products";
import { isPurchasable } from "@/lib/pricing";
import type { PublicProduct } from "@/lib/types";
import { useAddToCart } from "./useAddToCart";

export function ProductCard({ product, priority = false }: { product: PublicProduct; priority?: boolean }) {
  const imgRef = useRef<HTMLDivElement>(null);
  const add = useAddToCart();
  const cover = product.images[0]?.url ?? "/brand/logo.png";
  const canBuy = isPurchasable(product.status);
  // Keyboard users get the same "hover" state (quick add revealed) when focus is inside the card
  const [focused, setFocused] = useState(false);

  return (
    <motion.div
      whileHover="hover"
      initial="rest"
      animate={focused ? "hover" : "rest"}
      onFocusCapture={() => setFocused(true)}
      onBlurCapture={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocused(false);
      }}
      style={{ height: "100%" }}
    >
      <Card
        component={motion.article}
        variants={{ rest: { y: 0 }, hover: { y: -6 } }}
        transition={{ type: "spring", stiffness: 300, damping: 22 }}
        sx={{
          height: "100%",
          display: "flex",
          flexDirection: "column",
          position: "relative",
          bgcolor: "background.paper",
          "&:hover": { boxShadow: "0 24px 48px -24px rgba(201,58,118,.55)" },
          "&:focus-within": { boxShadow: "0 24px 48px -24px rgba(201,58,118,.55)" },
        }}
      >
        <Box
          ref={imgRef}
          sx={{
            position: "relative",
            aspectRatio: "1 / 1",
            overflow: "hidden",
            bgcolor: "primary.light",
            m: 1.25,
            borderRadius: 5,
          }}
        >
          <motion.div
            variants={{ rest: { scale: 1 }, hover: { scale: 1.07 } }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            style={{ position: "absolute", inset: 0 }}
          >
            <Image
              src={cover}
              alt={product.images[0]?.alt ?? product.name}
              fill
              priority={priority}
              sizes="(max-width: 600px) 100vw, (max-width: 1024px) 50vw, 380px"
              style={{ objectFit: "cover" }}
            />
          </motion.div>
          <Box sx={{ position: "absolute", top: 12, left: 12 }}>
            <StatusChip status={product.status} />
          </Box>
          {product.variants.length > 1 && (
            <Box
              aria-label={`${product.variants.length} colourways`}
              sx={{
                position: "absolute",
                bottom: 12,
                left: 12,
                display: "flex",
                gap: 0.5,
                p: 0.75,
                borderRadius: 99,
                bgcolor: "color-mix(in srgb, var(--mui-palette-background-paper) 85%, transparent)",
                backdropFilter: "blur(6px)",
              }}
            >
              {product.variants.map((v) => (
                <Box
                  key={v.id}
                  title={v.name}
                  sx={{
                    width: 14,
                    height: 14,
                    borderRadius: 99,
                    bgcolor: v.colorHex,
                    border: "2px solid #fff",
                  }}
                />
              ))}
            </Box>
          )}
          {/* Quick add slides up on hover (desktop) */}
          {canBuy && (
            <Box
              component={motion.div}
              variants={{ rest: { y: "120%", opacity: 0 }, hover: { y: 0, opacity: 1 } }}
              transition={{ type: "spring", stiffness: 380, damping: 28 }}
              sx={{
                position: "absolute",
                right: 12,
                bottom: 12,
                zIndex: 2,
                display: { xs: "none", md: "block" },
              }}
            >
              <Button
                variant="contained"
                size="small"
                startIcon={<AddShoppingCartRounded />}
                onClick={() => add(product, { fromEl: imgRef.current })}
                aria-label={`Quick add ${product.moq} × ${product.name} to cart`}
              >
                Quick add
              </Button>
            </Box>
          )}
        </Box>
        <Box sx={{ px: 2.5, pb: 2.5, pt: 0.5, display: "flex", flexDirection: "column", flex: 1 }}>
          <Typography
            component={NextLink}
            href={productHref(product.slug)}
            variant="h5"
            sx={{
              color: "text.primary",
              textDecoration: "none",
              "&::after": { content: '""', position: "absolute", inset: 0, zIndex: 0 },
              "&:focus-visible": { outline: "none" },
              "&:focus-visible::after": {
                outline: "3px solid var(--mui-palette-candy)",
                borderRadius: "24px",
              },
            }}
          >
            {product.name}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, mb: 2, flex: 1 }}>
            {product.shortDescription}
          </Typography>
          <Box sx={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 1 }}>
            <Box>
              <Typography sx={{ color: "primary.main", fontWeight: 800, fontSize: 22, lineHeight: 1 }}>
                {formatZAR(product.priceCents)}
                <Typography component="span" variant="body2" color="text.secondary" sx={{ fontWeight: 600 }}>
                  {" "}
                  / pack
                </Typography>
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                Min. order {product.moq} packs
              </Typography>
            </Box>
            {canBuy && (
              <Button
                variant="outlined"
                size="small"
                onClick={() => add(product, { fromEl: imgRef.current })}
                sx={{ display: { md: "none" }, position: "relative", zIndex: 1 }}
                aria-label={`Add ${product.moq} × ${product.name} to cart`}
              >
                Add {product.moq}
              </Button>
            )}
          </Box>
        </Box>
      </Card>
    </motion.div>
  );
}
