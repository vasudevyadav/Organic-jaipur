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
  description: "Organic Jaipur’s Christmas 2026 offer dates, eligible 5% prepaid discount and shopping links for Bilona ghee, cold-pressed oil, raw honey and Rajasthani pickles.",
  alternates: { canonical: SEASONAL_OFFER_PATH },
  keywords: [
    "Christmas 2026 offer Jaipur",
    "5% Christmas offer Jaipur",
    "Bilona ghee Christmas offer 2026",
    "cold-pressed oil Christmas offer",
  ],
});

const offerFaqs = [
  {
    question: "When is the Organic Jaipur Christmas 2026 offer?",
    answer: "The offer runs from 17 through 25 December 2026, India Standard Time.",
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
    ? "Starts 17 December 2026"
    : now < SEASONAL_OFFER_END
      ? "Available through 25 December 2026 (IST)"
      : "This offer ended on 25 December 2026 (IST)";

  return (
    <main className="bg-[#fffdf8] text-forest-900">
      <section className="relative isolate overflow-hidden bg-forest-900 px-5 py-16 text-white sm:py-24">
        <div className="absolute -top-32 -right-24 -z-10 size-96 rounded-full border-[48px] border-honey-400/10" />
        <div className="absolute -bottom-48 -left-24 -z-10 size-[28rem] rounded-full bg-terracotta-500/15 blur-3xl" />
        <div className="mx-auto grid max-w-5xl items-center gap-10 md:grid-cols-[1fr_auto]">
          <div>
            <p className="inline-flex rounded-full border border-honey-400/30 bg-honey-400/10 px-4 py-2 text-xs font-bold tracking-[.18em] text-honey-400 uppercase">{status}</p>
            <p className="mt-7 text-sm font-bold tracking-[.28em] text-white/60 uppercase">Organic Jaipur Christmas Special</p>
            <h1 className="mt-3 max-w-3xl font-display text-5xl leading-[.98] sm:text-7xl">Festive table, <em className="font-normal text-honey-400">farm-fresh goodness.</em></h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-white/75">
              Bilona ghee, cold-pressed oils, raw honey aur Rajasthani pickles par eligible prepaid orders ke liye Christmas saving.
            </p>
            <Link href="/products" className="mt-8 inline-flex rounded-full bg-honey-400 px-6 py-3.5 font-bold text-forest-950 shadow-[0_12px_36px_rgba(234,179,8,.2)] transition hover:-translate-y-0.5 hover:bg-honey-500">
              Shop &amp; save 5% →
            </Link>
          </div>
          <div className="relative mx-auto grid size-60 place-items-center rounded-full border border-white/15 bg-white/5 text-center shadow-2xl backdrop-blur sm:size-72">
            <div className="absolute inset-3 rounded-full border border-dashed border-honey-400/35" />
            <div>
              <span className="block font-display text-8xl leading-none text-honey-400">5%</span>
              <span className="mt-2 block text-sm font-bold tracking-[.28em] uppercase">Christmas off</span>
              <span className="mt-3 block text-xs text-white/55">Prepaid orders</span>
            </div>
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-5xl px-5 py-12">
        <div className="grid gap-3 rounded-2xl border border-forest-900/10 bg-white p-4 shadow-sm sm:grid-cols-3 sm:p-5">
          {[
            ["01", "Choose favourites", "Pick your pantry essentials"],
            ["02", "Pay online", "Select Razorpay at checkout"],
            ["03", "Save 5%", "Discount appears automatically"],
          ].map(([number, title, copy]) => (
            <div key={number} className="rounded-xl bg-cream/70 p-4">
              <span className="text-xs font-bold text-terracotta-600">{number}</span>
              <h2 className="mt-1 font-display text-xl">{title}</h2>
              <p className="mt-1 text-sm text-forest-700">{copy}</p>
            </div>
          ))}
        </div>
        <h2 className="mt-12 font-display text-3xl">What to shop for</h2>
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
