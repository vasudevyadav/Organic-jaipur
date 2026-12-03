import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";
import { SITE_URL, STOREFRONT_CATEGORY_VALUES } from "@/lib/constants";
import { MAKING_PROCESSES } from "@/lib/making-process";
import { BLOG_POSTS } from "@/lib/blog-posts";
import { SEASONAL_OFFER_END, SEASONAL_OFFER_PATH } from "@/lib/seasonal-offer";
import { JAIPUR_LOCALITIES } from "@/lib/jaipur-localities";
import { RAJASTHAN_CITIES } from "@/lib/rajasthan-cities";

// Refresh database-backed product URLs without requiring a deployment.
export const revalidate = 3600;

const CONTENT_LAST_MODIFIED = new Date("2026-10-07T00:00:00+05:30");

const STATIC_ROUTES: Array<{
  path: string;
  priority: number;
  changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
}> = [
  { path: "", priority: 1, changeFrequency: "weekly" },
  { path: "/products", priority: 0.9, changeFrequency: "weekly" },
  { path: "/bilona-ghee-jaipur", priority: 0.8, changeFrequency: "weekly" },
  { path: "/cold-pressed-oil-jaipur", priority: 0.8, changeFrequency: "weekly" },
  { path: "/raw-honey-jaipur", priority: 0.8, changeFrequency: "weekly" },
  { path: "/organic-products-jaipur", priority: 0.85, changeFrequency: "weekly" },
  { path: "/organic-products-rajasthan", priority: 0.85, changeFrequency: "weekly" },
  { path: "/about", priority: 0.6, changeFrequency: "monthly" },
  { path: "/farm-to-home", priority: 0.6, changeFrequency: "monthly" },
  { path: "/quality-promise", priority: 0.6, changeFrequency: "monthly" },
  { path: "/blog", priority: 0.7, changeFrequency: "weekly" },
  { path: "/contact", priority: 0.5, changeFrequency: "monthly" },
  { path: "/privacy-policy", priority: 0.3, changeFrequency: "yearly" },
  { path: "/terms-and-conditions", priority: 0.3, changeFrequency: "yearly" },
  { path: "/shipping-policy", priority: 0.4, changeFrequency: "monthly" },
  { path: "/return-refund-policy", priority: 0.3, changeFrequency: "yearly" },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  let products: Array<{ slug: string; updatedAt: Date; imageUrl: string }> = [];

  try {
    products = await prisma.product.findMany({
      // Temporarily unavailable products still have useful, indexable pages.
      where: { category: { in: STOREFRONT_CATEGORY_VALUES } },
      select: { slug: true, updatedAt: true, imageUrl: true },
    });
  } catch (error) {
    // Keep all static, Jaipur and Rajasthan URLs discoverable even during a
    // temporary database outage. Product URLs return on the next regeneration.
    console.error("Could not load product URLs for sitemap", error);
  }

  const staticEntries: MetadataRoute.Sitemap = STATIC_ROUTES.map((route) => ({
    url: `${SITE_URL}${route.path}`,
    lastModified: route.path.endsWith("-jaipur") || route.path === "" ? undefined : CONTENT_LAST_MODIFIED,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));

  const productEntries: MetadataRoute.Sitemap = products.map((product) => ({
    url: `${SITE_URL}/products/${product.slug}`,
    lastModified: product.updatedAt,
    changeFrequency: "weekly",
    priority: 0.8,
    images: [encodeURI(product.imageUrl.startsWith("http") ? product.imageUrl : `${SITE_URL}${product.imageUrl}`)],
  }));

  const makingProcessEntries: MetadataRoute.Sitemap = MAKING_PROCESSES.map((process) => ({
    url: `${SITE_URL}/making-process/${process.slug}`,
    changeFrequency: "monthly",
    priority: 0.6,
  }));

  const blogEntries: MetadataRoute.Sitemap = BLOG_POSTS.map((post) => ({
    url: `${SITE_URL}/blog/${post.slug}`,
    lastModified: new Date(post.publishDate),
    changeFrequency: "monthly",
    priority: 0.65,
  }));

  const locationEntries: MetadataRoute.Sitemap = [
    ...JAIPUR_LOCALITIES.map((locality) => ({
      url: `${SITE_URL}/organic-products-jaipur/${locality.slug}`,
      lastModified: CONTENT_LAST_MODIFIED,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
    ...RAJASTHAN_CITIES.map((city) => ({
      url: `${SITE_URL}/organic-products-rajasthan/${city.slug}`,
      lastModified: CONTENT_LAST_MODIFIED,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  ];

  return [
    ...staticEntries,
    ...(Date.now() < SEASONAL_OFFER_END ? [{ url: `${SITE_URL}${SEASONAL_OFFER_PATH}` }] : []),
    ...productEntries,
    ...makingProcessEntries,
    ...blogEntries,
    ...locationEntries,
  ];
}
