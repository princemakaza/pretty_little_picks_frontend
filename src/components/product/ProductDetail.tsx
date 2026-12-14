"use client";
import { useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import Alert from "@mui/material/Alert";
import Tooltip from "@mui/material/Tooltip";
import AddShoppingCartRounded from "@mui/icons-material/AddShoppingCartRounded";
import WhatsApp from "@mui/icons-material/WhatsApp";
import LocalShippingOutlined from "@mui/icons-material/LocalShippingOutlined";
import { Gallery, type GalleryImage } from "./Gallery";
import { QtyStepper } from "@/components/common/QtyStepper";
import { StatusChip } from "@/components/common/StatusChip";
import { InsideIcon } from "@/components/common/InsideIcon";
import { useAddToCart } from "@/components/shop/useAddToCart";
import { useSiteSettings } from "@/components/common/SiteSettingsContext";
import { useAppDispatch, useAppSelector, useCartReady } from "@/store/hooks";
import { openCart } from "@/store/slices/uiSlice";
import { formatZAR } from "@/lib/money";
import { isPurchasable } from "@/lib/pricing";
import { whatsappLink } from "@/lib/site";
import type { PublicProduct } from "@/lib/types";

export function ProductDetail({ product }: { product: PublicProduct }) {
  const settings = useSiteSettings();
  const dispatch = useAppDispatch();
  const add = useAddToCart();
  const imageRef = useRef<HTMLDivElement>(null);

  const firstInStock = product.variants.find((v) => v.stock > 0) ?? product.variants[0] ?? null;
  const [variantId, setVariantId] = useState<string | null>(firstInStock?.id ?? null);
  const variant = product.variants.find((v) => v.id === variantId) ?? null;

  // Packs of this product already in the cart count towards the MOQ
  const cartReady = useCartReady();
  const inCartStored = useAppSelector((s) =>
    s.cart.lines.filter((l) => l.productId === product.id).reduce((n, l) => n + l.quantity, 0),
  );
  const inCart = cartReady ? inCartStored : 0;
  const minQty = Math.max(1, product.moq - inCart);
  const available = variant ? variant.stock : product.stock;
  const [qty, setQty] = useState(product.moq);
  const quantity = Math.min(Math.max(qty, minQty), Math.max(minQty, available));

  // Gallery: variant photos first so choosing a colourway shows it
  const images: GalleryImage[] = useMemo(() => {
    const list: GalleryImage[] = [];
    for (const v of product.variants)
      if (v.imageUrl) list.push({ url: v.imageUrl, alt: `${product.name} in ${v.name}` });
    for (const i of product.images)
      if (!list.some((x) => x.url === i.url)) list.push({ url: i.url, alt: i.alt });
    return list.length ? list : [{ url: "/brand/logo.png", alt: product.name }];
  }, [product]);
  const [active, setActive] = useState(0);

  const chooseVariant = (id: string) => {
    setVariantId(id);
    const v = product.variants.find((x) => x.id === id);
    const idx = images.findIndex((i) => i.url === v?.imageUrl);
    if (idx >= 0) setActive(idx);
  };

  const purchasable = isPurchasable(product.status) && available > 0;
  const variantSoldOut = !!variant && variant.stock <= 0;

  return (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: { xs: "1fr", md: "1.05fr 1fr" },
        gap: { xs: 4, md: 7 },
        alignItems: "start",
        "& > *": { minWidth: 0 },
      }}
    >
      <Box sx={{ position: { md: "sticky" }, top: { md: 100 } }}>
        <Gallery images={images} active={active} onActiveChange={setActive} imageRef={imageRef} />
      </Box>

      <Box>
        <Box sx={{ display: "flex", gap: 1, alignItems: "center", mb: 1.5, flexWrap: "wrap" }}>
          <StatusChip status={product.status} />
          {product.category && (
            <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 700 }}>
              {product.category.name}
            </Typography>
          )}
        </Box>
        <Typography variant="h1" component="h1" sx={{ fontSize: "clamp(2.2rem, 3vw + 1rem, 3.25rem)" }}>
          {product.name}
        </Typography>
        <Box sx={{ display: "flex", alignItems: "baseline", gap: 1, mt: 1.5 }}>
          <Typography sx={{ fontSize: 32, fontWeight: 800, color: "primary.main" }}>
            {formatZAR(product.priceCents)}
          </Typography>
          <Typography color="text.secondary" sx={{ fontWeight: 700 }}>
            per pack
          </Typography>
        </Box>
        <Typography color="text.secondary" sx={{ mt: 2, fontSize: 18 }}>
          {product.shortDescription}
        </Typography>

        {product.variants.length > 0 && (
          <Box sx={{ mt: 3.5 }}>
            <Typography id="colourway-label" sx={{ fontWeight: 800, mb: 1.25 }}>
              Colourway:{" "}
              <Box component="span" sx={{ color: "secondary.main" }}>
                {variant?.name}
              </Box>
              {variantSoldOut && (
                <Box component="span" sx={{ color: "error.main", ml: 1 }}>
                  (sold out)
                </Box>
              )}
            </Typography>
            <Box
              role="radiogroup"
              aria-labelledby="colourway-label"
              sx={{ display: "flex", gap: 1.25, flexWrap: "wrap" }}
            >
              {product.variants.map((v) => {
                const selected = v.id === variantId;
                return (
                  <Tooltip key={v.id} title={`${v.name}${v.stock <= 0 ? ": sold out" : ""}`}>
                    <Box
                      component={motion.button}
                      whileTap={{ scale: 0.9 }}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      aria-label={`${v.name}${v.stock <= 0 ? ", sold out" : ""}`}
                      onClick={() => chooseVariant(v.id)}
                      sx={{
                        width: 44,
                        height: 44,
                        borderRadius: 99,
                        cursor: "pointer",
                        border: "3px solid",
                        borderColor: selected ? "primary.main" : "background.paper",
                        outline: "1px solid",
                        outlineColor: "border",
                        bgcolor: v.colorHex,
                        position: "relative",
                        opacity: v.stock <= 0 ? 0.45 : 1,
                        boxShadow: selected ? "0 0 0 3px var(--mui-palette-primary-light)" : "none",
                        transition: "box-shadow .2s, border-color .2s",
                        "&::after":
                          v.stock <= 0
                            ? {
                                content: '""',
                                position: "absolute",
                                inset: "45% -2px auto",
                                height: 3,
                                bgcolor: "error.main",
                                transform: "rotate(-45deg)",
                              }
                            : undefined,
                      }}
                    />
                  </Tooltip>
                );
              })}
            </Box>
          </Box>
        )}

        <Alert
          severity="info"
          icon={false}
          sx={{
            mt: 3.5,
            borderRadius: 4,
            bgcolor: "peach.main",
            color: "peach.contrastText",
            fontWeight: 600,
          }}
        >
          <strong>Minimum order: {product.moq} packs.</strong>{" "}
          {product.variants.length > 1 ? "Mix colourways to reach it. " : ""}
          {inCart > 0 && `You already have ${inCart} in your cart.`}
        </Alert>

        {purchasable ? (
          <Box sx={{ mt: 3, display: "flex", gap: 2, alignItems: "center", flexWrap: "wrap" }}>
            <QtyStepper
              value={quantity}
              min={minQty}
              max={Math.max(minQty, available)}
              onChange={setQty}
              label="Number of packs"
            />
            <Box>
              <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 700 }}>
                Line total
              </Typography>
              <Typography sx={{ fontWeight: 800, fontSize: 22 }} aria-live="polite">
                {formatZAR(quantity * product.priceCents)}
              </Typography>
            </Box>
            <Button
              variant="contained"
              size="large"
              startIcon={<AddShoppingCartRounded />}
              sx={{ flex: { xs: "1 1 100%", sm: "1 1 auto" } }}
              onClick={() => {
                const ok = add(product, { variant, quantity, fromEl: imageRef.current });
                if (ok) setTimeout(() => dispatch(openCart()), 850);
              }}
            >
              Add {quantity} to cart
            </Button>
          </Box>
        ) : (
          <Box sx={{ mt: 3, display: "grid", gap: 1.5 }}>
            <Button variant="contained" size="large" disabled>
              {product.status === "COMING_SOON"
                ? "Coming soon"
                : variantSoldOut
                  ? "This colourway is sold out"
                  : "Out of stock"}
            </Button>
            <Button
              variant="outlined"
              size="large"
              startIcon={<WhatsApp />}
              href={whatsappLink(
                settings.whatsappNumber,
                `Hi! Please let me know when ${product.name}${variant ? ` (${variant.name})` : ""} is back in stock ✦`,
              )}
              target="_blank"
              rel="noopener"
            >
              Notify me on WhatsApp
            </Button>
          </Box>
        )}

        <Box
          sx={{ mt: 4, p: 3, borderRadius: 6, border: 1, borderColor: "border", bgcolor: "background.paper" }}
        >
          <Typography variant="h5" component="h2" sx={{ mb: 2 }}>
            What&rsquo;s inside
          </Typography>
          <Box
            component="ul"
            sx={{
              listStyle: "none",
              m: 0,
              p: 0,
              display: "grid",
              gridTemplateColumns: { xs: "1fr 1fr", sm: "repeat(3, 1fr)" },
              gap: 1.5,
            }}
          >
            {product.inside.map((item, i) => (
              <motion.li
                key={item}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
                style={{ display: "flex", alignItems: "center", gap: 10 }}
              >
                <Box
                  sx={{
                    width: 40,
                    height: 40,
                    flexShrink: 0,
                    borderRadius: 99,
                    bgcolor: "primary.light",
                    color: "text.primary",
                    display: "grid",
                    placeItems: "center",
                  }}
                >
                  <InsideIcon name={item} size={22} />
                </Box>
                <Typography variant="body2" sx={{ fontWeight: 700 }}>
                  {item}
                </Typography>
              </motion.li>
            ))}
          </Box>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
            All packs come in a clear resealable bag.
          </Typography>
        </Box>

        <Box sx={{ mt: 3 }}>
          {product.description.split(/\n\n+/).map((para, i) => (
            <Typography key={i} color="text.secondary" sx={{ mb: 1.5 }}>
              {para}
            </Typography>
          ))}
        </Box>

        <Box sx={{ mt: 2, display: "grid", gap: 1 }}>
          <Typography variant="body2" sx={{ display: "flex", gap: 1, alignItems: "center", fontWeight: 700 }}>
            <LocalShippingOutlined fontSize="small" color="secondary" /> Courier anywhere in South Africa ·{" "}
            {settings.deliveryEstimate}
          </Typography>
          <Typography variant="body2" sx={{ display: "flex", gap: 1, alignItems: "center", fontWeight: 700 }}>
            <WhatsApp fontSize="small" color="secondary" /> Order on WhatsApp: we reply with payment details
          </Typography>
        </Box>
      </Box>
    </Box>
  );
}
