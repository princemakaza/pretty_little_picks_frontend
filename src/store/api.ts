import { createApi, fakeBaseQuery } from "@reduxjs/toolkit/query/react";
import type { PublicProduct } from "@/lib/types";
import { getPublicProducts } from "@/lib/products";
import { API_URL } from "@/lib/site";

/**
 * Product data for the browser (cart price/stock refresh, shop list).
 * Comes from the backend when NEXT_PUBLIC_API_URL is set. If the backend is not
 * set or can't be reached, the list built into the site (src/data/products.ts) is used.
 */
export const api = createApi({
  reducerPath: "api",
  baseQuery: fakeBaseQuery(),
  tagTypes: ["Products"],
  endpoints: (build) => ({
    getProducts: build.query<PublicProduct[], void>({
      queryFn: async () => {
        if (!API_URL) return { data: getPublicProducts() };
        try {
          const response = await fetch(`${API_URL}/products`, { signal: AbortSignal.timeout(10_000) });
          if (!response.ok) throw new Error(`Products request failed: ${response.status}`);
          return { data: (await response.json()) as PublicProduct[] };
        } catch (error) {
          console.warn("Backend unavailable, using the built-in product list", error);
          return { data: getPublicProducts() };
        }
      },
      providesTags: ["Products"],
    }),
  }),
});

export const { useGetProductsQuery } = api;
