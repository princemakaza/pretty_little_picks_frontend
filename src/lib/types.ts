// Client-safe shared types (never import the Prisma client in browser code).

export const PRODUCT_STATUSES = ["IN_STOCK", "LOW_STOCK", "OUT_OF_STOCK", "COMING_SOON", "HIDDEN"] as const;
export type ProductStatus = (typeof PRODUCT_STATUSES)[number];

export const ORDER_STATUSES = [
  "PENDING_PAYMENT",
  "PAID",
  "PACKING",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
  "REFUNDED",
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export type PublicVariant = {
  id: string;
  name: string;
  colorHex: string;
  imageUrl: string | null;
  stock: number;
};

export type PublicImage = { id: string; url: string; alt: string };

/** Product shape sent to the browser */
export type PublicProduct = {
  id: string;
  slug: string;
  name: string;
  shortDescription: string;
  description: string;
  priceCents: number;
  moq: number;
  inside: string[];
  featured: boolean;
  category: { name: string; slug: string } | null;
  status: ProductStatus; // effective status (auto low-stock applied)
  stock: number; // total available
  images: PublicImage[];
  variants: PublicVariant[];
};

export type CartLine = {
  key: string; // productId:variantId
  productId: string;
  variantId: string | null;
  slug: string;
  name: string;
  variantName: string | null;
  image: string;
  unitPriceCents: number;
  moq: number;
  maxStock: number;
  quantity: number;
};

export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  PENDING_PAYMENT: "Awaiting payment",
  PAID: "Paid",
  PACKING: "Packing",
  SHIPPED: "Shipped",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
  REFUNDED: "Refunded",
};

export const PRODUCT_STATUS_LABEL: Record<ProductStatus, string> = {
  IN_STOCK: "In stock",
  LOW_STOCK: "Low stock",
  OUT_OF_STOCK: "Out of stock",
  COMING_SOON: "Coming soon",
  HIDDEN: "Hidden / draft",
};

export const SA_PROVINCES = [
  "Eastern Cape",
  "Free State",
  "Gauteng",
  "KwaZulu-Natal",
  "Limpopo",
  "Mpumalanga",
  "North West",
  "Northern Cape",
  "Western Cape",
] as const;
