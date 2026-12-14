import { NextResponse } from "next/server";
import { getPublicProducts } from "@/lib/products";

export const dynamic = "force-dynamic";

export async function GET() {
  const products = await getPublicProducts();
  return NextResponse.json(products, {
    headers: { "Cache-Control": "public, s-maxage=30, stale-while-revalidate=120" },
  });
}
