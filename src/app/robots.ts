import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/constants";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/" },
      {
        userAgent: [
          "OAI-SearchBot", "ChatGPT-User", "GPTBot",
          "Claude-SearchBot", "Claude-User", "ClaudeBot",
          "PerplexityBot", "Perplexity-User",
          "Googlebot", "Google-Extended", "Bingbot",
        ],
        allow: "/",
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
