"use client";
import { useCallback } from "react";
import { useAppDispatch, useAppStore } from "@/store/hooks";
import { addItem, lineKey } from "@/store/slices/cartSlice";
import { showToast } from "@/store/slices/uiSlice";
import { useFlyToCart } from "@/components/motion/FlyToCart";
import { isPurchasable } from "@/lib/pricing";
import type { PublicProduct, PublicVariant } from "@/lib/types";

function coverOf(p: PublicProduct, v?: PublicVariant | null) {
  return v?.imageUrl ?? p.images[0]?.url ?? "/brand/logo.png";
}

export function useAddToCart() {
  const dispatch = useAppDispatch();
  const store = useAppStore();
  const fly = useFlyToCart();

  return useCallback(
    (
      p: PublicProduct,
      opts: { variant?: PublicVariant | null; quantity?: number; fromEl?: Element | null },
    ) => {
      if (!isPurchasable(p.status)) return false;
      const variant = p.variants.length
        ? (opts.variant ?? p.variants.find((v) => v.stock > 0) ?? null)
        : null;
      if (p.variants.length && !variant) return false;
      const maxStock = variant ? variant.stock : p.stock;
      if (maxStock <= 0) {
        dispatch(showToast("Sorry, that colourway is sold out.", "warning"));
        return false;
      }
      // Already-added packs of this product count towards the MOQ
      const lines = store.getState().cart.lines;
      const already = lines.filter((l) => l.productId === p.id).reduce((s, l) => s + l.quantity, 0);
      const existing = lines.find((l) => l.key === lineKey(p.id, variant?.id ?? null));
      const quantity = opts.quantity ?? Math.max(1, p.moq - already);
      if ((existing?.quantity ?? 0) + quantity > maxStock) {
        dispatch(showToast(`Only ${maxStock} in stock for this pack.`, "warning"));
        return false;
      }

      const image = coverOf(p, variant);
      dispatch(
        addItem({
          productId: p.id,
          variantId: variant?.id ?? null,
          slug: p.slug,
          name: p.name,
          variantName: variant?.name ?? null,
          image,
          unitPriceCents: p.priceCents,
          moq: p.moq,
          maxStock,
          quantity,
        }),
      );
      fly(opts.fromEl ?? null, image);
      dispatch(showToast(`Added ${quantity} × ${p.name}${variant ? ` (${variant.name})` : ""} ✦`));
      return true;
    },
    [dispatch, store, fly],
  );
}
