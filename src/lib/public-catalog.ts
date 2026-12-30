import { cache } from "react";
import { unstable_cache } from "next/cache";
import { connection } from "next/server";
import type { Product } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { STOREFRONT_CATEGORY_VALUES } from "@/lib/constants";
import { reportIssue } from "@/lib/report-issue";
import snapshot from "./catalog-snapshot.json";

const ttl = 60;
type Catalog = { products: Product[]; savedAt: number };
let lastGood: Catalog | undefined;
let retryAt = 0;

async function withDeadline<T>(query: PromiseLike<T>): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([query, new Promise<never>((_, reject) => {
      timer = setTimeout(() => reject(new Error("Catalog read timed out")), 3000);
    })]);
  } finally {
    clearTimeout(timer);
  }
}

// Throw on failed refresh so Next keeps the last successful cache entry.
// Never write the bundled fallback back into the shared cache.
const readCatalog = unstable_cache(async (): Promise<Catalog> => {
  try {
    const products = await withDeadline(prisma.product.findMany({
      where: { category: { in: STOREFRONT_CATEGORY_VALUES } },
      orderBy: [{ createdAt: "desc" }, { id: "asc" }],
    }));
    lastGood = { products, savedAt: Date.now() };
    retryAt = 0;
    return lastGood;
  } catch {
    retryAt = Date.now() + 15000;
    reportIssue("database");
    throw new Error("Public catalog refresh failed");
  }
}, ["storefront-catalog-v1"], { revalidate: ttl, tags: ["public-catalog"] });

export const getCatalog = cache(async () => {
  await connection();
  if (Date.now() >= retryAt) {
    try {
      const entry = await readCatalog();
      if (!lastGood || entry.savedAt >= lastGood.savedAt) lastGood = entry;
    } catch {
      if (!retryAt || retryAt <= Date.now()) reportIssue("database");
    }
  }
  const rows = lastGood?.products ?? snapshot;
  const products: Product[] = rows.map(p => ({
    ...p, category: p.category as Product["category"],
    createdAt: new Date(p.createdAt), updatedAt: new Date(p.updatedAt),
  }));
  const stale = retryAt > Date.now() || !lastGood || Date.now() - lastGood.savedAt > ttl * 1000;
  return { products, stale };
});

export function filterProducts(products: Product[], params: {
  category?: string; inStock?: string; minPrice?: string; maxPrice?: string; sort?: string;
}, featuredFirst = false) {
  const filtered = products.filter(p =>
    (!params.category || params.category === p.category) &&
    (params.inStock !== "true" || p.inStock) &&
    (!params.minPrice || p.price >= Number(params.minPrice)) &&
    (!params.maxPrice || p.price <= Number(params.maxPrice))
  );
  switch (params.sort) {
    case "price_asc": return filtered.sort((a,b) => a.price - b.price);
    case "price_desc": return filtered.sort((a,b) => b.price - a.price);
    case "name_asc": return filtered.sort((a,b) => a.name.localeCompare(b.name));
    default: return featuredFirst ? filtered.sort((a,b) => Number(b.featured) - Number(a.featured)) : filtered;
  }
}

export function searchCatalog(products: Product[], query: string) {
  const term = query.toLowerCase();
  return products.filter(p => p.name.toLowerCase().includes(term) || p.description.toLowerCase().includes(term));
}

// Only published review fields belong in the public cache.
const readReviews = unstable_cache(async (productId: string) => {
  try {
    const reviews = await withDeadline(prisma.review.findMany({
      where: { productId, verifiedPurchase: true },
      select: { id: true, productId: true, rating: true, comment: true,
        customerName: true, verifiedPurchase: true, createdAt: true },
      orderBy: { createdAt: "desc" },
    }));
    const count = reviews.length;
    const average = count ? reviews.reduce((sum, review) => sum + review.rating, 0) / count : 0;
    return { reviews, average, count, unavailable: false };
  } catch {
    reportIssue("database");
    throw new Error("Review refresh failed");
  }
}, ["storefront-reviews-v1"], { revalidate: ttl, tags: ["public-reviews"] });

export async function getPublicReviews(productId: string) {
  try {
    return await readReviews(productId);
  } catch {
    return { reviews: [], average: 0, count: 0, unavailable: true };
  }
}
