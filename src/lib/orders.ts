// Shapes returned by the backend's /transactions endpoints.
export const ORDER_STATUS_LABEL = {
  PENDING: "Waiting for payment",
  PAID: "Paid",
  CANCELLED: "Cancelled",
  REFUNDED: "Refunded",
} as const;
export type OrderStatus = keyof typeof ORDER_STATUS_LABEL;

export type Order = {
  orderNumber: string;
  status: OrderStatus;
  customer: {
    name: string;
    businessName?: string;
    phone: string;
    email: string;
    addressLine1: string;
    addressLine2?: string;
    suburb?: string;
    city: string;
    province: string;
    postalCode: string;
    notes?: string;
  };
  items: {
    productId: string;
    variantId: string | null;
    name: string;
    variantName: string | null;
    unitPriceCents: number;
    quantity: number;
    totalCents: number;
  }[];
  subtotalCents: number;
  deliveryCents: number;
  totalCents: number;
  paymentMethod: string | null;
  paymentReference: string | null;
  createdAt: string;
};

export const ORDER_STATUS_COLOR = {
  PENDING: "warning",
  PAID: "success",
  CANCELLED: "default",
  REFUNDED: "default",
} as const;

export const formatDate = (iso: string) =>
  new Intl.DateTimeFormat("en-ZA", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Africa/Johannesburg",
  }).format(new Date(iso));
