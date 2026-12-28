import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import AnimatedSection from "@/components/AnimatedSection";
import FaqAccordion from "@/components/FaqAccordion";
import FaqJsonLd from "@/components/FaqJsonLd";
import BreadcrumbJsonLd from "@/components/BreadcrumbJsonLd";
import { CATEGORIES, SITE_NAME, SITE_URL, faqsForJaipurLocality } from "@/lib/constants";
import { JAIPUR_LOCALITIES } from "@/lib/jaipur-localities";
import { serializeJsonLd } from "@/lib/json-ld";

type Props = { params: Promise<{ locality: string }> };

export function generateStaticParams() {
  return JAIPUR_LOCALITIES.map((locality) => ({ locality: locality.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locality: slug } = await params;
  const locality = JAIPUR_LOCALITIES.find((item) => item.slug === slug);
  if (!locality) return { title: "Organic Products in Jaipur" };

  const title = `A2 Ghee Near ${locality.name}, Jaipur`;
  const description = `Looking for A2 ghee near ${locality.name}? We deliver A2 Bilona ghee, cold-pressed mustard oil, raw honey and Rajasthani pickles, grown and made on our own farm in Pachewar, Tonk.`;

  return {
    title,
    description,
    alternates: { canonical: `/organic-products-jaipur/${locality.slug}` },
    keywords: [
      `A2 ghee near ${locality.name}`,
      `A2 ghee ${locality.name} Jaipur`,
      `organic products ${locality.name}`,
      `cold-pressed mustard oil ${locality.name}`,
      `raw honey ${locality.name} Jaipur`,
      `Rajasthani pickles ${locality.name}`,
    ],
    openGraph: {
      type: "website",
      url: `${SITE_URL}/organic-products-jaipur/${locality.slug}`,
      title,
      description,
      images: [{ url: "/images/generated/banner-shop-farm-v3.jpg" }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

export default async function JaipurLocalityPage({ params }: Props) {
  const { locality: slug } = await params;
  const locality = JAIPUR_LOCALITIES.find((item) => item.slug === slug);
  if (!locality) notFound();

  const faqs = faqsForJaipurLocality(locality.name);
  const localityIndex = JAIPUR_LOCALITIES.findIndex((item) => item.slug === locality.slug);
  const moreJaipurAreas = Array.from({ length: Math.min(6, JAIPUR_LOCALITIES.length - 1) }, (_, offset) =>
    JAIPUR_LOCALITIES[(localityIndex + offset + 1) % JAIPUR_LOCALITIES.length],
  );
  const canonicalUrl = `${SITE_URL}/organic-products-jaipur/${locality.slug}`;
  const serviceJsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${canonicalUrl}#delivery-service`,
    name: `Organic product delivery in ${locality.name}, Jaipur`,
    url: canonicalUrl,
    serviceType: "Farm-made organic food product delivery",
    provider: { "@id": `${SITE_URL}/#organization`, name: SITE_NAME },
    areaServed: {
      "@type": "Place",
      name: `${locality.name}, Jaipur, Rajasthan`,
      containedInPlace: { "@type": "City", name: "Jaipur" },
    },
  };

  return (
    <main className="overflow-hidden bg-[#fbf8ef]">
      <BreadcrumbJsonLd
        items={[
          { name: "Home", href: "/" },
          { name: "Organic Products in Jaipur", href: "/organic-products-jaipur" },
          { name: locality.name, href: `/organic-products-jaipur/${locality.slug}` },
        ]}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(serviceJsonLd) }}
      />

      <section className="relative min-h-[380px] overflow-hidden bg-forest-900 text-white sm:min-h-[420px]">
        <Image src="/images/generated/banner-shop-farm-v3.jpg" alt="Illustration of Organic Jaipur products available across Jaipur" fill priority sizes="100vw" className="absolute inset-0 h-full w-full object-cover object-center" />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(8,29,20,.9)_0%,rgba(8,29,20,.58)_48%,rgba(8,29,20,.06)_82%)]" />
        <AnimatedSection className="relative mx-auto flex min-h-[380px] max-w-7xl flex-col justify-center px-5 py-16 sm:min-h-[420px] sm:px-8">
          <p className="flex items-center gap-3 text-[10px] font-extrabold uppercase tracking-[.24em] text-honey-400">
            <span className="h-px w-10 bg-honey-400" /> Jaipur delivery
          </p>
          <h1 className="mt-6 max-w-3xl font-display text-4xl leading-[.98] tracking-[-.03em] sm:text-6xl">
            {locality.name} Ka Ghar-Ghar Swaad,{" "}
            <em className="font-normal text-honey-400">Organic Jaipur Ke Saath.</em>
          </h1>
          <p className="mt-6 max-w-xl text-sm leading-7 text-white/68 sm:text-base">
            {locality.name} is {locality.blurb} Order A2 Bilona ghee, cold-pressed mustard
            oil, raw honey and Rajasthani pickles for home delivery in {locality.name}.
            Our farm is in Pachewar, Tonk.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/products"
              className="rounded-full bg-honey-400 px-7 py-3.5 text-sm font-bold text-forest-900"
            >
              Shop all products →
            </Link>
            <Link
              href="/contact"
              className="rounded-full border border-white/25 px-7 py-3.5 text-sm font-bold text-white"
            >
              Ask about delivery
            </Link>
          </div>
        </AnimatedSection>
      </section>

      <section className="border-b border-forest-900/10 bg-white px-5 py-10 sm:px-8 sm:py-14">
        <article className="mx-auto max-w-4xl">
          <p className="text-xs font-bold uppercase tracking-[.2em] text-terracotta-500">
            Direct answer
          </p>
          <h2 className="mt-3 font-display text-3xl leading-tight text-forest-900 sm:text-4xl">
            Does Organic Jaipur deliver to {locality.name}?
          </h2>
          <p className="mt-5 text-lg leading-8 text-forest-900/75">
            <strong className="text-forest-900">Yes.</strong> If you are searching for A2 ghee
            near {locality.name}, Organic Jaipur delivers A2 Bilona ghee, cold-pressed mustard
            oil, raw honey and Rajasthani lal mirch chutney to homes in
            {" "}{locality.name}. Delivery is free within the current Jaipur service area and payment
            options include Cash on Delivery and online payment for eligible addresses. Send your complete address and PIN code on WhatsApp so the Jaipur
            team can confirm stock and the available delivery slot before dispatch.
          </p>
          <p className="mt-4 text-sm leading-6 text-forest-900/55">
            Service information reviewed by the Organic Jaipur fulfilment team on{" "}
            <time dateTime="2026-08-21">21 August 2026</time>. Delivery timing depends on order
            time, stock and the day&apos;s route.
            {locality.slug === "ajmer-road" && (
              <> For office details and directions to Mahapura Road, see our <Link href="/contact" className="underline">contact page</Link>.</>
            )}
            {["tonk-road", "pratap-nagar"].includes(locality.slug) && (
              <> For home delivery, include your colony or apartment name along with your PIN code when confirming your address.</>
            )}
          </p>
        </article>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-14 sm:px-8">
        <p className="text-xs font-bold tracking-[.2em] text-terracotta-500 uppercase">
          Shop by category
        </p>
        <h2 className="mt-3 font-display text-3xl text-forest-900 sm:text-4xl">
          Farm Se Taiyaar, <em className="font-normal text-brand-700">{locality.name} Mein Ghar Tak.</em>
        </h2>
        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {CATEGORIES.map((category) => (
            <Link
              key={category.value}
              href={`/products?category=${category.value}`}
              className="rounded-2xl border border-forest-900/10 bg-white px-5 py-6 text-center font-display text-lg text-forest-900 transition hover:border-brand-300 hover:shadow-md"
            >
              {category.label}
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-8 sm:px-8 sm:py-10">
        <p className="text-xs font-bold tracking-[.2em] text-terracotta-500 uppercase">
          Explore Jaipur delivery
        </p>
        <div className="mt-5 flex flex-wrap gap-2.5">
          <Link
            href="/organic-products-jaipur"
            className="rounded-full bg-forest-900 px-5 py-2.5 text-xs font-bold text-white"
          >
            All Jaipur areas
          </Link>
          <Link
            href="/contact"
            className="rounded-full border border-forest-900/12 px-5 py-2.5 text-xs font-bold text-forest-900 transition hover:bg-[#faf7ee]"
          >
            Confirm my address
          </Link>
          {moreJaipurAreas.map((area) => (
            <Link
              key={area.slug}
              href={`/organic-products-jaipur/${area.slug}`}
              className="rounded-full border border-forest-900/12 px-5 py-2.5 text-xs font-bold text-forest-900 transition hover:bg-[#faf7ee]"
            >
              {area.name}
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-8 sm:px-8 sm:py-14">
        <p className="text-xs font-bold tracking-[.2em] text-terracotta-500 uppercase">
          Common questions
        </p>
        <h2 className="mt-3 font-display text-3xl text-forest-900 sm:text-4xl">
          Sawaal {locality.name} Ke, <em className="font-normal text-brand-700">Jawaab Hamare.</em>
        </h2>
        <div className="mt-8 max-w-3xl">
          <FaqAccordion items={faqs} />
        </div>
      </section>

      <FaqJsonLd items={faqs} />
    </main>
  );
}
