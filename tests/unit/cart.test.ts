import { describe, expect, it } from "vitest";
import reducer, {
  addItem,
  setQuantity,
  removeItem,
  selectMoqIssues,
  selectSubtotal,
  type CartState,
} from "@/store/slices/cartSlice";
import { deliveryFeeCents, effectiveStatus, findMoqIssues, minLineQuantity } from "@/lib/pricing";

const base = {
  productId: "p1",
  slug: "normal-tissue-pack",
  name: "Normal Tissue Pack",
  image: "/x.jpg",
  unitPriceCents: 3000,
  moq: 6,
  maxStock: 30,
};
const empty: CartState = { lines: [], hydrated: true };
const sel = (cart: CartState) => ({ cart });

describe("cart slice", () => {
  it("adds a line and merges repeat adds of the same colourway", () => {
    let s = reducer(empty, addItem({ ...base, variantId: "pink", variantName: "Pink", quantity: 6 }));
    s = reducer(s, addItem({ ...base, variantId: "pink", variantName: "Pink", quantity: 2 }));
    expect(s.lines).toHaveLength(1);
    expect(s.lines[0].quantity).toBe(8);
    expect(selectSubtotal(sel(s))).toBe(24000);
  });

  it("never exceeds available stock", () => {
    const s = reducer(empty, addItem({ ...base, variantId: null, variantName: null, quantity: 99 }));
    expect(s.lines[0].quantity).toBe(30);
  });

  it("blocks lowering a line below the product MOQ", () => {
    let s = reducer(empty, addItem({ ...base, variantId: null, variantName: null, quantity: 6 }));
    s = reducer(s, setQuantity({ key: s.lines[0].key, quantity: 2 }));
    expect(s.lines[0].quantity).toBe(6);
  });

  it("lets colourways be mixed to reach the MOQ", () => {
    let s = reducer(empty, addItem({ ...base, variantId: "pink", variantName: "Pink", quantity: 6 }));
    s = reducer(s, addItem({ ...base, variantId: "blue", variantName: "Blue", quantity: 3 }));
    // pink can now drop to 3 because blue contributes 3
    s = reducer(s, setQuantity({ key: s.lines[0].key, quantity: 1 }));
    expect(s.lines[0].quantity).toBe(3);
    expect(selectMoqIssues(sel(s))).toEqual([]);
  });

  it("reports an MOQ issue when a colourway is removed", () => {
    let s = reducer(empty, addItem({ ...base, variantId: "pink", variantName: "Pink", quantity: 3 }));
    s = reducer(s, addItem({ ...base, variantId: "blue", variantName: "Blue", quantity: 3 }));
    s = reducer(s, removeItem(s.lines[1].key));
    expect(selectMoqIssues(sel(s))).toEqual([
      { productId: "p1", name: "Normal Tissue Pack", moq: 6, quantity: 3 },
    ]);
  });
});

describe("pricing helpers", () => {
  it("findMoqIssues totals per product", () => {
    expect(
      findMoqIssues([
        { productId: "a", quantity: 4, moq: 6, name: "A" },
        { productId: "a", quantity: 2, moq: 6, name: "A" },
        { productId: "b", quantity: 5, moq: 6, name: "B" },
      ]),
    ).toEqual([{ productId: "b", name: "B", moq: 6, quantity: 5 }]);
  });

  it("minLineQuantity is at least 1", () => {
    const lines = [
      { key: "a:1", productId: "a", quantity: 10 },
      { key: "a:2", productId: "a", quantity: 2 },
    ];
    expect(minLineQuantity(lines, "a:2", 6)).toBe(1);
    expect(minLineQuantity(lines, "a:1", 6)).toBe(4);
  });

  it("delivery fee is waived above the threshold", () => {
    expect(deliveryFeeCents(10000, { flatRateCents: 9900, freeThresholdCents: 150000 })).toBe(9900);
    expect(deliveryFeeCents(150000, { flatRateCents: 9900, freeThresholdCents: 150000 })).toBe(0);
    expect(deliveryFeeCents(0, { flatRateCents: 9900, freeThresholdCents: null })).toBe(0);
  });

  it("effectiveStatus applies low stock automatically but respects manual statuses", () => {
    expect(effectiveStatus("IN_STOCK", 50, 12)).toBe("IN_STOCK");
    expect(effectiveStatus("IN_STOCK", 12, 12)).toBe("LOW_STOCK");
    expect(effectiveStatus("IN_STOCK", 0, 12)).toBe("OUT_OF_STOCK");
    expect(effectiveStatus("COMING_SOON", 50, 12)).toBe("COMING_SOON");
    expect(effectiveStatus("HIDDEN", 50, 12)).toBe("HIDDEN");
  });
});
