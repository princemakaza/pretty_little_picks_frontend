"use client";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/auth/AuthProvider";
import { useAppDispatch, useAppStore } from "@/store/hooks";
import { addItem, lineKey } from "@/store/slices/cartSlice";
import { showToast } from "@/store/slices/uiSlice";
import { useFlyToCart } from "@/components/motion/FlyToCart";
import { rememberForAfterSignIn, toCartLine } from "@/lib/cart-line";
import { isPurchasable } from "@/lib/pricing";
import { API_URL } from "@/lib/site";
import type { PublicProduct, PublicVariant } from "@/lib/types";

/** Carts belong to an account, so guests are sent to sign in first and the pack is added afterwards */
export function useAddToCart() {
  const dispatch = useAppDispatch();
  const store = useAppStore();
  const fly = useFlyToCart();
  const router = useRouter();
  const { ready, user } = useAuth();
  const signedIn = !!user;
  const [waiting, setWaiting] = useState(false);

  // Also covers a tap made before we knew whether anyone is signed in
  useEffect(() => {
    if (!waiting || !ready || signedIn) return;
    const here = window.location.pathname + window.location.search;
    router.push(`/login?for=cart&next=${encodeURIComponent(here)}`);
  }, [waiting, ready, signedIn, router]);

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

      if (API_URL && (!signedIn || !store.getState().cart.hydrated)) {
        // CartSync adds it as soon as this person's cart is loaded
        rememberForAfterSignIn({
          productId: p.id,
          variantId: variant?.id ?? null,
          quantity: opts.quantity ?? p.moq,
        });
        setWaiting(true);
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

      const line = toCartLine(p, variant, quantity);
      dispatch(addItem(line));
      fly(opts.fromEl ?? null, line.image);
      dispatch(showToast(`Added ${quantity} × ${p.name}${variant ? ` (${variant.name})` : ""} ✦`));
      return true;
    },
    [dispatch, store, fly, signedIn],
  );
}
