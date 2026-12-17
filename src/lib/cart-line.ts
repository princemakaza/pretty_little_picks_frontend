import type { CartLine, PublicProduct, PublicVariant } from "./types";

export type CartItem = { productId: string; variantId: string | null; quantity: number };

export const toCartItems = (lines: CartLine[]): CartItem[] =>
  lines.map(({ productId, variantId, quantity }) => ({ productId, variantId, quantity }));

export function toCartLine(
  p: PublicProduct,
  variant: PublicVariant | null,
  quantity: number,
): Omit<CartLine, "key"> {
  return {
    productId: p.id,
    variantId: variant?.id ?? null,
    slug: p.slug,
    name: p.name,
    variantName: variant?.name ?? null,
    image: variant?.imageUrl ?? p.images[0]?.url ?? "/brand/logo.png",
    unitPriceCents: p.priceCents,
    moq: p.moq,
    maxStock: variant ? variant.stock : p.stock,
    quantity,
  };
}

/** Fills in a saved item from the current products, or null if it is no longer sold */
export function findCartLine(item: CartItem, products: PublicProduct[]): Omit<CartLine, "key"> | null {
  const product = products.find((p) => p.id === item.productId);
  const variant = product?.variants.find((v) => v.id === item.variantId) ?? null;
  if (!product || (product.variants.length ? !variant : item.variantId)) return null;
  return toCartLine(product, variant, item.quantity);
}

// ── The pack someone tried to add before signing in ──────
const PENDING_KEY = "plp:add-after-sign-in";
const PENDING_MINUTES = 30;

export function rememberForAfterSignIn(item: CartItem): void {
  try {
    sessionStorage.setItem(PENDING_KEY, JSON.stringify({ item, at: Date.now() }));
  } catch {
    /* storage blocked: they can add it again */
  }
}

export function takeRememberedItem(): CartItem | null {
  try {
    const raw = sessionStorage.getItem(PENDING_KEY);
    sessionStorage.removeItem(PENDING_KEY);
    if (!raw) return null;
    const { item, at } = JSON.parse(raw) as { item: CartItem; at: number };
    return Date.now() - at < PENDING_MINUTES * 60_000 ? item : null;
  } catch {
    return null;
  }
}
