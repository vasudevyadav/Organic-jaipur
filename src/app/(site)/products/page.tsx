import { pageMetadata } from "@/lib/metadata";
import { Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import type { Category, Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import ProductCard from "@/components/ProductCard";
import AnimatedSection from "@/components/AnimatedSection";
import ProductFilters from "@/components/ProductFilters";
import {
  CATEGORIES,
  STOREFRONT_CATEGORY_VALUES,
  FAQS_BY_CATEGORY,
  FAQS_PRODUCTS_ALL,
  SITE_URL,
} from "@/lib/constants";
import FaqAccordion from "@/components/FaqAccordion";
import FaqJsonLd from "@/components/FaqJsonLd";
import BreadcrumbJsonLd from "@/components/BreadcrumbJsonLd";
import { serializeJsonLd } from "@/lib/json-ld";
import { productDisplayName } from "@/lib/utils";

type Props = {
  searchParams: Promise<{
    category?: string;
    sort?: string;
    inStock?: string;
    minPrice?: string;
    maxPrice?: string;
  }>;
};

export async function generateMetadata({ searchParams }: Props) {
  const params = await searchParams;
  const { category } = params;
  const activeCategory = CATEGORIES.find((item) => item.value === category);
  const hasNonCanonicalFilters = Boolean(
    params.sort || params.inStock || params.minPrice || params.maxPrice || (category && !activeCategory),
  );
  const title = activeCategory
    ? `Buy ${activeCategory.label} Online in Jaipur & Rajasthan`
    : "Shop Ghee, Oils, Honey, Pickles & Chutneys Online";
  const description = activeCategory
    ? `${CATEGORY_INTROS[activeCategory.value].copy} Compare current packs and prices. Free Jaipur delivery and Rajasthan shipping.`
    : "Order Gir, Desi and Buffalo Bilona ghee, cold-pressed oils, raw honey, pickles and chutneys. Compare ingredients, pack sizes and current prices.";
  return pageMetadata({
    title,
    description,
    alternates: { canonical: activeCategory ? `/products?category=${activeCategory.value}` : "/products" },
    robots: hasNonCanonicalFilters
      ? { index: false, follow: true }
      : { index: true, follow: true },
  });
}

const CATEGORY_INTROS: Record<string, { title: string; copy: string }> = {
  GHEE: {
    title: "Har Rasoi Ka Apna Ghee, Har Zaroorat Ka Apna Pack",
    copy: "Pick Gir cow ghee for a distinctive aroma, desi cow ghee for daily use or richer buffalo ghee for frying and sweets. Compare the current pack sizes and prices below.",
  },
  MUSTARD_OIL: {
    title: "Har Tadka Alag, Uska Tel Bhi Alag",
    copy: "Black mustard oil is sharp and pungent; yellow mustard oil is milder. Groundnut, sunflower and coconut oils suit different everyday cooking needs.",
  },
  HONEY: {
    title: "Sirf Mithaas Nahi, Kudrat Ka Asli Swaad",
    copy: "Lightly filtered and unheated, with no added sugar or syrup. Natural crystallisation can occur and does not affect quality.",
  },
  PICKLES: {
    title: "Achar Aur Chutney Ka Chatpata Swaad",
    copy: "Choose green chilli pickle or laal mirch chutney made to order from sun-dried local-farmer chillies, ground on a silbatta with cumin, garlic, curd and a little ghee (contains milk). Check each product for its ingredients and storage instructions.",
  },
};

export default async function ProductsPage({ searchParams }: Props) {
  const { category, sort, inStock, minPrice, maxPrice } = await searchParams;
  const activeCategory = CATEGORIES.some((c) => c.value === category)
    ? (category as Category)
    : undefined;

  const where: Prisma.ProductWhereInput = {
    category: { in: STOREFRONT_CATEGORY_VALUES },
  };
  if (activeCategory) where.category = activeCategory;
  if (inStock === "true") where.inStock = true;
  if (minPrice || maxPrice) {
    where.price = {
      ...(minPrice ? { gte: Number(minPrice) } : {}),
      ...(maxPrice ? { lte: Number(maxPrice) } : {}),
    };
  }

  const orderBy:
    | Prisma.ProductOrderByWithRelationInput
    | Prisma.ProductOrderByWithRelationInput[] =
    sort === "price_asc"
      ? { price: "asc" }
      : sort === "price_desc"
        ? { price: "desc" }
        : sort === "name_asc"
          ? { name: "asc" }
          : [{ featured: "desc" }, { createdAt: "desc" }];

  const products = await prisma.product.findMany({ where, orderBy });
  if (!sort) {
    const mainProductOrder = [
      "A2 Gir Cow Ghee",
      "Buffalo Bilona Ghee",
      "Kachi Ghani Black Mustard Oil",
      "Rajasthani Laal Mirch Chutney",
    ];
    products.sort((a, b) => {
      const aIndex = mainProductOrder.indexOf(a.name);
      const bIndex = mainProductOrder.indexOf(b.name);
      if (aIndex !== -1 || bIndex !== -1) {
        return (aIndex === -1 ? mainProductOrder.length : aIndex) -
          (bIndex === -1 ? mainProductOrder.length : bIndex);
      }
      return Number(b.featured) - Number(a.featured);
    });
  }
  const activeLabel = CATEGORIES.find((c) => c.value === activeCategory)?.label;
  const faqItems = activeCategory
    ? (FAQS_BY_CATEGORY[activeCategory] ?? FAQS_PRODUCTS_ALL)
    : FAQS_PRODUCTS_ALL;
  const itemListJsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "@id": `${SITE_URL}/products${activeCategory ? `?category=${activeCategory}` : ""}#product-list`,
    name: activeLabel ? `${activeLabel} available from Organic Jaipur` : "Organic Jaipur product range",
    numberOfItems: products.length,
    itemListElement: products.map((product, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: productDisplayName(product.name, product.unit),
      url: `${SITE_URL}/products/${product.slug}`,
    })),
  };

  return (
    <main className="overflow-x-clip">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(itemListJsonLd) }}
      />
      <BreadcrumbJsonLd
        items={[
          { name: "Home", href: "/" },
          { name: "Shop", href: "/products" },
          ...(activeCategory
            ? [
                {
                  name: activeLabel!,
                  href: `/products?category=${activeCategory}`,
                },
              ]
            : []),
        ]}
      />
      <section className="hero-grain relative isolate min-h-[420px] overflow-hidden bg-[#0f281c] text-cream sm:min-h-[480px]">
        <Image
          src="/farm-media/ghee.jpg"
          alt="Golden ghee being poured into a steel vessel"
          fill
          priority
          sizes="100vw"
          className="absolute inset-0 -z-20 h-full w-full object-cover object-center"
        />
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(8,29,20,.72)_0%,rgba(8,29,20,.3)_48%,rgba(8,29,20,.04)_82%)]" />
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(0deg,rgba(8,29,20,.72)_0%,transparent_55%)]" />
        <AnimatedSection className="mx-auto flex min-h-[420px] max-w-7xl flex-col justify-center px-5 py-16 sm:min-h-[480px] sm:px-8">
          <p className="flex items-center gap-3 text-[10px] font-bold tracking-[.28em] text-honey-400 uppercase sm:text-xs">
            <span className="h-px w-8 bg-honey-400" /> Shop
          </p>
          <h1 className="mt-5 max-w-3xl font-display text-5xl leading-[.95] tracking-[-.04em] sm:text-6xl lg:text-7xl">
            {activeLabel ? (
              <>
                {activeLabel} Online,{" "}
                <em className="font-normal text-honey-400">
                  Jaipur Se Aapke Ghar.
                </em>
              </>
            ) : (
              <>
                Ghee, Oils, Honey,{" "}
                <em className="font-normal text-honey-400">
                  Pickles & Chutneys.
                </em>
              </>
            )}
          </h1>
          <p className="mt-6 max-w-xl text-sm leading-7 text-white/68 sm:text-base">
            Compare pack size, flavour, ingredients and use. Prices include all
            taxes. Get free delivery in Jaipur, Cash on Delivery and courier
            shipping across Rajasthan.
          </p>
          <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-[11px] font-bold uppercase tracking-[.12em] text-white/70 sm:text-xs">
            <span className="flex items-center gap-2">
              <i className="h-1.5 w-1.5 rounded-full bg-honey-400" /> Prices
              Include Tax
            </span>
            <span className="flex items-center gap-2">
              <i className="h-1.5 w-1.5 rounded-full bg-honey-400" /> Cash on
              Delivery
            </span>
            <span className="flex items-center gap-2">
              <i className="h-1.5 w-1.5 rounded-full bg-honey-400" /> Free
              Jaipur Delivery
            </span>
          </div>
          <Link
            href="/organic-products-jaipur"
            className="mt-6 inline-flex w-fit items-center gap-2 text-xs font-bold text-honey-400 underline underline-offset-4 hover:text-honey-300"
          >
            Delivering across Jaipur: see all areas we cover →
          </Link>
        </AnimatedSection>
      </section>

      <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8 sm:py-14">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-start">
          <Suspense fallback={null}>
            <ProductFilters />
          </Suspense>

          <div className="min-w-0 flex-1">
            {activeCategory && CATEGORY_INTROS[activeCategory] && (
              <div className="mb-6 rounded-2xl border border-forest-900/8 bg-[#faf7ee] p-5 sm:p-6">
                <h2 className="font-display text-xl text-forest-900 sm:text-2xl">
                  {CATEGORY_INTROS[activeCategory].title}
                </h2>
                <p className="mt-2 text-sm leading-6 text-forest-900/60">
                  {CATEGORY_INTROS[activeCategory].copy}
                </p>
              </div>
            )}
            <div className="flex items-end justify-between border-b border-forest-900/10 pb-4">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[.2em] text-terracotta-500">
                  Aapki Rasoi Ke Liye Taiyaar
                </p>
                <h2 className="mt-1 font-display text-2xl text-forest-900">
                  {activeLabel ?? "All Products"}
                </h2>
              </div>
              <p className="rounded-full bg-brand-50 px-3 py-1.5 text-xs font-bold text-brand-800">
                {products.length} item{products.length === 1 ? "" : "s"}
              </p>
            </div>

            {products.length === 0 ? (
              <p className="mt-16 text-center text-forest-900/60">
                No products match these filters. Try adjusting your search.
              </p>
            ) : (
              <div className="mt-6 grid grid-cols-1 gap-7 sm:grid-cols-2 2xl:grid-cols-3">
                {products.map((product, i) => (
                  <AnimatedSection key={product.id} delay={(i % 6) * 0.06}>
                    <ProductCard product={product} />
                  </AnimatedSection>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <section className="mx-auto grid max-w-7xl items-center gap-8 px-5 py-8 sm:px-8 sm:py-12 lg:grid-cols-[1.15fr_.85fr] lg:gap-12">
        <div className="min-w-0">
          <p className="text-xs font-bold tracking-[.2em] text-terracotta-500 uppercase">
            Aapke Sawaal
          </p>
          <h2 className="mt-3 font-display text-3xl text-forest-900 sm:text-4xl">
            {activeLabel
              ? `${activeLabel} Ke Sawaal, Hamare Jawaab`
              : "Sawaal Aapke, Jawaab Hamare"}
          </h2>
          <div className="mt-8 max-w-3xl">
            <FaqAccordion items={faqItems} />
          </div>
        </div>
        <div className="relative mx-auto aspect-square w-full max-w-[500px]">
          <Image
            src="/images/founder-with-a2-ghee-v1.png"
            alt="Organic Jaipur founder holding A2 Gir Cow Ghee"
            fill
            sizes="(min-width: 1024px) 40vw, (min-width: 560px) 500px, 90vw"
            className="object-contain object-bottom"
          />
        </div>
      </section>

      <FaqJsonLd items={faqItems} />
    </main>
  );
}
