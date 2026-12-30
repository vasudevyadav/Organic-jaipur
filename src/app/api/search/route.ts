import { NextRequest, NextResponse } from "next/server";
import { getCatalog, searchCatalog } from "@/lib/public-catalog";

export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams.get("q")?.trim() ?? "";

  if (q.length < 2) {
    return NextResponse.json({ products: [] });
  }

  const { products, stale } = await getCatalog();
  return NextResponse.json({ products: searchCatalog(products, q).slice(0, 6), stale });
}
