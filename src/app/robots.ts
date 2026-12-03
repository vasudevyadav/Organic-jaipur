import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/constants";

const PRIVATE_PATHS = [
  "/admin/",
  "/api/",
  "/account/",
  "/cart",
  "/checkout",
  "/order-confirmation/",
  "/track-order",
  "/wishlist",
  "/search",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: PRIVATE_PATHS },
      {
        userAgent: [
          "OAI-SearchBot", "ChatGPT-User", "GPTBot",
          "Claude-SearchBot", "Claude-User", "ClaudeBot",
          "PerplexityBot", "Perplexity-User",
          "Googlebot", "Google-Extended", "Bingbot",
        ],
        allow: "/",
        disallow: PRIVATE_PATHS,
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
