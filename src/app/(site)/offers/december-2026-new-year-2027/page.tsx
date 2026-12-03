import Link from "next/link";
import FaqJsonLd from "@/components/FaqJsonLd";
import { CATEGORIES, ONLINE_PAYMENT_DISCOUNT_PERCENT } from "@/lib/constants";
import { pageMetadata } from "@/lib/metadata";
import { PANTRY_USES } from "@/lib/pantry-faqs";
import {
  SEASONAL_OFFER_END,
  SEASONAL_OFFER_PATH,
  SEASONAL_OFFER_START,
  SEASONAL_OFFER_TITLE,
} from "@/lib/seasonal-offer";

export const revalidate = 300;

export const metadata = pageMetadata({
  title: SEASONAL_OFFER_TITLE,
  description: "Organic Jaipur’s December 2026 and New Year 2027 offer dates, eligible prepaid discount and shopping links for Bilona ghee, cold-pressed oil, raw honey and Rajasthani pickles.",
  alternates: { canonical: SEASONAL_OFFER_PATH },
  keywords: [
    "December 2026 offer Jaipur",
    "New Year 2027 offer Jaipur",
    "Bilona ghee New Year offer 2027",
    "cold-pressed oil December 2026 offer",
  ],
});

const offerFaqs = [
  {
    question: "When is the Organic Jaipur December and New Year 2027 offer?",
    answer: "The offer runs from 1 December 2026 through 1 January 2027, India Standard Time.",
  },
  {
    question: "How do I get the prepaid discount?",
    answer: `Choose online payment at checkout during the offer period. Eligible prepaid orders receive ${ONLINE_PAYMENT_DISCOUNT_PERCENT}% off. If you also use a coupon, the discounts combine only when the coupon terms allow it. Cash on Delivery is ineligible for the prepaid discount.`,
  },
];

export default function SeasonalOfferPage() {
  // Server-rendered campaign status must be evaluated against request/build time.
  // eslint-disable-next-line react-hooks/purity
  const now = Date.now();
  const status = now < SEASONAL_OFFER_START
    ? "Starts 1 December 2026"
    : now < SEASONAL_OFFER_END
      ? "Available through 1 January 2027 (IST)"
      : "This offer ended on 1 January 2027 (IST)";

  return (
    <main className="bg-[#fffdf8] text-forest-900">
      <section className="bg-forest-900 px-5 py-14 text-white sm:py-20">
        <div className="mx-auto max-w-5xl">
          <p className="font-semibold text-honey-400">{status}</p>
          <h1 className="mt-3 font-display text-4xl sm:text-6xl">{SEASONAL_OFFER_TITLE}</h1>
          <p className="mt-4 max-w-2xl text-lg leading-7">
            Organic Jaipur’s year-end offer gives eligible prepaid orders {ONLINE_PAYMENT_DISCOUNT_PERCENT}% off during the offer period. Shop for Bilona ghee, cold-pressed oils, raw honey and Rajasthani pickles and chutneys.
          </p>
          <Link href="/products" className="mt-6 inline-block rounded-full bg-honey-400 px-5 py-3 font-semibold text-forest-900">
            Shop pantry products
          </Link>
        </div>
      </section>
      <section className="mx-auto max-w-5xl px-5 py-12">
        <h2 className="font-display text-3xl">What to shop for</h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          {CATEGORIES.map(({ value, label }) => (
            <article key={value} className="rounded-xl border border-forest-900/10 p-5">
              <h3 className="text-lg font-semibold">
                <Link href={`/products?category=${value}`} className="underline">{label}</Link>
              </h3>
              <p className="mt-2 leading-6">{PANTRY_USES[value]}</p>
            </article>
          ))}
        </div>
        <h2 className="mt-10 font-display text-3xl">Offer dates and payment terms</h2>
        <dl className="mt-5 space-y-5">
          {offerFaqs.map(({ question, answer }) => (
            <div key={question}>
              <dt className="font-semibold">{question}</dt>
              <dd className="mt-1 leading-6">{answer}</dd>
            </div>
          ))}
        </dl>
      </section>
      <FaqJsonLd items={offerFaqs} />
    </main>
  );
}
