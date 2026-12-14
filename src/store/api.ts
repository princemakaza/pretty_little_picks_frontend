import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import type { OrderStatus, PublicProduct } from "@/lib/types";
import type { TrackInput } from "@/lib/validation";

export type TrackedOrder = {
  number: string;
  status: OrderStatus;
  createdAt: string;
  paidAt: string | null;
  courierName: string | null;
  trackingNumber: string | null;
  totalCents: number;
  items: { productName: string; variantName: string | null; quantity: number }[];
};

export const api = createApi({
  reducerPath: "api",
  baseQuery: fetchBaseQuery({ baseUrl: "/api" }),
  tagTypes: ["Products"],
  endpoints: (build) => ({
    getProducts: build.query<PublicProduct[], void>({
      query: () => "products",
      providesTags: ["Products"],
      keepUnusedDataFor: 60,
    }),
    trackOrder: build.mutation<TrackedOrder, TrackInput>({
      query: (body) => ({ url: "track", method: "POST", body }),
    }),
  }),
});

export const { useGetProductsQuery, useTrackOrderMutation } = api;
