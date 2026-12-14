import { createApi, fakeBaseQuery } from "@reduxjs/toolkit/query/react";
import type { PublicProduct } from "@/lib/types";
import { getPublicProducts } from "@/lib/products";

/**
 * Product data for the browser (cart price/stock refresh, shop list).
 * The site is static for now, so this reads the product list built into the
 * site (src/data/products.ts). When a backend API exists, swap `queryFn` for
 * `query: () => "products"` with `baseQuery: fetchBaseQuery({ baseUrl: "<api url>" })`.
 */
export const api = createApi({
  reducerPath: "api",
  baseQuery: fakeBaseQuery(),
  tagTypes: ["Products"],
  endpoints: (build) => ({
    getProducts: build.query<PublicProduct[], void>({
      queryFn: () => ({ data: getPublicProducts() }),
      providesTags: ["Products"],
    }),
  }),
});

export const { useGetProductsQuery } = api;
