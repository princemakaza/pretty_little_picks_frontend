import { describe, expect, it } from "vitest";
import { findCartLine } from "@/lib/cart-line";
import { getPublicProducts } from "@/lib/products";

const products = getPublicProducts();

describe("findCartLine", () => {
  it("fills in a saved item with the current price, stock and colourway", () => {
    const line = findCartLine({ productId: "normal-tissue-pack", variantId: "blue", quantity: 7 }, products);
    expect(line).toMatchObject({ variantName: "Blue", unitPriceCents: 3000, maxStock: 30, quantity: 7 });
  });

  it("drops products and colourways that are no longer sold", () => {
    expect(findCartLine({ productId: "gone", variantId: null, quantity: 6 }, products)).toBeNull();
    expect(
      findCartLine({ productId: "normal-tissue-pack", variantId: "gone", quantity: 6 }, products),
    ).toBeNull();
    expect(
      findCartLine({ productId: "normal-tissue-pack", variantId: null, quantity: 6 }, products),
    ).toBeNull();
  });
});
