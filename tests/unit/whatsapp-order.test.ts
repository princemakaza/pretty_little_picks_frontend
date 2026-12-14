import { describe, expect, it } from "vitest";
import { newOrderNumber, orderToWhatsAppMessage } from "@/lib/whatsapp-order";
import { toWaNumber, whatsappLink } from "@/lib/site";
import type { CartLine } from "@/lib/types";

const line = (over: Partial<CartLine> = {}): CartLine => ({
  key: "normal-tissue-pack:pink",
  productId: "normal-tissue-pack",
  variantId: "pink",
  slug: "normal-tissue-pack",
  name: "Normal Tissue Pack",
  variantName: "Pink",
  image: "/products/normal-tissue-pink.jpg",
  unitPriceCents: 3000,
  moq: 6,
  maxStock: 36,
  quantity: 6,
  ...over,
});

describe("WhatsApp orders", () => {
  it("makes PLP-XXXXXX references without look-alike characters", () => {
    for (let i = 0; i < 200; i++) expect(newOrderNumber()).toMatch(/^PLP-[A-HJ-NP-Z2-9]{6}$/);
  });

  it("builds the full order message", () => {
    const text = orderToWhatsAppMessage(
      "PLP-ABC234",
      [
        line(),
        line({
          key: "perfume-pack:",
          productId: "perfume-pack",
          variantId: null,
          name: "Perfume Pack",
          variantName: null,
          unitPriceCents: 4000,
        }),
      ],
      { subtotal: 42000, delivery: 9900 },
      {
        name: "Thandi",
        businessName: "",
        phone: "069 576 9233",
        email: "t@example.com",
        addressLine1: "1 Main Rd",
        addressLine2: "",
        suburb: "Soweto",
        city: "Johannesburg",
        province: "Gauteng",
        postalCode: "1804",
        notes: "",
        acceptTerms: true,
      },
    );
    expect(text).toContain("*PLP-ABC234*");
    expect(text).toContain("• 6 × Normal Tissue Pack (Pink) @ R30.00 = R180.00");
    expect(text).toContain("• 6 × Perfume Pack @ R40.00 = R240.00");
    expect(text).toContain("*Total: R519.00*");
    expect(text).toContain("Deliver to: 1 Main Rd, Soweto, Johannesburg, Gauteng, 1804");
    expect(text).not.toContain("Business:");
    expect(text).not.toContain("Notes:");
  });

  it("formats SA numbers for wa.me", () => {
    expect(toWaNumber("069 576 9233")).toBe("27695769233");
    expect(toWaNumber("+27 69 576 9233")).toBe("27695769233");
    expect(whatsappLink("069 576 9233", "Hi & bye")).toBe("https://wa.me/27695769233?text=Hi%20%26%20bye");
  });
});
