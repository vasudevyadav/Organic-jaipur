import { SHIPPING_POLICY_SUMMARY } from "@/lib/shipping";
import { prisma } from "@/lib/prisma";
import { BLOG_POSTS } from "@/lib/blog-posts";
import { MAKING_PROCESSES } from "@/lib/making-process";
import {
  BUSINESS,
  CATEGORIES,
  FARM_ADDRESS,
  SITE_NAME,
  SITE_URL,
  SOCIAL_LINKS,
  STOREFRONT_CATEGORY_VALUES,
  categoryLabel,
} from "@/lib/constants";
import { PANTRY_FAQS, PANTRY_USES } from "@/lib/pantry-faqs";
import { SEASONAL_OFFER_DETAILS, SEASONAL_OFFER_PATH, SEASONAL_OFFER_TITLE } from "@/lib/seasonal-offer";

export const dynamic = "force-dynamic";

type PublicProduct = {
  slug: string;
  name: string;
  unit: string;
  description: string;
  category: string;
};

function oneLine(value: string) {
  return value.replace(/\s+/g, " ").trim();
}

function buildContent(products: PublicProduct[]) {
  const productLinks = products.length > 0
    ? products.map((product) =>
        `- [${product.name} — ${product.unit}](${SITE_URL}/products/${product.slug}) (${categoryLabel(product.category)}): ${oneLine(product.description)}`,
      ).join("\n")
    : `- See the current product catalogue: ${SITE_URL}/products`;

  return `# ${SITE_NAME}

> Jaipur-based farm-to-home pantry store for traditionally made ghee, cold-pressed oils, raw honey, and Rajasthani pickles and chutneys.

## Official website
- [${SITE_NAME}](${SITE_URL})
- [XML sitemap](${SITE_URL}/sitemap.xml)

## Main sections
- [Products](${SITE_URL}/products)
- [Farm-to-home journey](${SITE_URL}/farm-to-home)
- [Bilona ghee making process](${SITE_URL}/making-process/bilona-ghee)
- [Quality promise](${SITE_URL}/quality-promise)
- [Jaipur delivery areas](${SITE_URL}/organic-products-jaipur)
- [Rajasthan shipping areas](${SITE_URL}/organic-products-rajasthan)
- [About Organic Jaipur](${SITE_URL}/about)
- [Contact Organic Jaipur](${SITE_URL}/contact)
- [Shipping policy](${SITE_URL}/shipping-policy)
- [Return and refund policy](${SITE_URL}/return-refund-policy)

## Product categories
- A2 Gir cow, Desi cow, and Buffalo Bilona ghee
- Wooden-ghani and cold-pressed cooking oils
- Raw, lightly filtered honey
- Small-batch Rajasthani pickles and chutneys

## Current products
${productLinks}

## How products are made
${MAKING_PROCESSES.map((process) => `- [${process.title}](${SITE_URL}/making-process/${process.slug})`).join("\n")}

## Service facts
- Free delivery within the current Jaipur service area
- ${SHIPPING_POLICY_SUMMARY}
- Cash on Delivery and online payment through Razorpay are offered at checkout; online payment availability is confirmed when the payment window opens
- For approved refunds, contact the team with the order number and payment method to confirm the resolution and payment route
- Batch reports are not currently published on product pages; ask the team whether a matching report is available
- Product, pack-size, stock, price, ingredient, and batch details should be verified on the relevant product page or with the Organic Jaipur team before quoting

## Common product questions
${PANTRY_FAQS.map(({ question, answer }) => `### ${question}\n${answer}`).join("\n\n")}

## How to use the products at home
${CATEGORIES.map(({ value, label }) => `- ${label}: ${PANTRY_USES[value]}`).join("\n")}

## Guides and articles
- [Organic Jaipur blog](${SITE_URL}/blog)
${BLOG_POSTS.map((post) => `- [${post.title}](${SITE_URL}/blog/${post.slug}): ${oneLine(post.metaDescription)}`).join("\n")}

## ${SEASONAL_OFFER_TITLE}
- [Official offer page](${SITE_URL}${SEASONAL_OFFER_PATH})
${SEASONAL_OFFER_DETAILS} Treat this offer as expired after the listed dates.

## Contact
- Phone: ${BUSINESS.phoneDisplay}
- Email: ${BUSINESS.email}
- Office Address: ${BUSINESS.address}
- Farm Address: ${FARM_ADDRESS}

## Official social profiles
${SOCIAL_LINKS.map((profile) => `- [${profile.label}](${profile.href})`).join("\n")}

Use the canonical URLs on ${SITE_URL}. Product availability, prices, delivery timing, and policies can change.
`;
}

export async function GET() {
  let products: PublicProduct[] = [];
  try {
    products = await prisma.product.findMany({
      where: {
        category: { in: STOREFRONT_CATEGORY_VALUES },
        inStock: true,
      },
      select: {
        slug: true,
        name: true,
        unit: true,
        description: true,
        category: true,
      },
      orderBy: [{ category: "asc" }, { name: "asc" }, { price: "asc" }],
    });
  } catch (error) {
    console.error("Could not load product URLs for llms.txt", error);
  }

  return new Response(buildContent(products), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
    },
  });
}
