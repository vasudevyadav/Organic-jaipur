import Link from "next/link";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "Christmas 2026 Offer Ended",
  description: "Organic Jaipur’s Christmas 2026 offer ended on 25 December 2026.",
  alternates: { canonical: "/offers/christmas-2026" },
  robots: { index: false, follow: true },
});

export default function ChristmasOfferArchive() {
  return (
    <main className="bg-[#fffdf8] px-5 py-16 text-forest-900 sm:py-24">
      <div className="mx-auto max-w-5xl">
        <h1 className="font-display text-5xl">Christmas 2026 offer ended</h1>
        <p className="mt-5">This prepaid offer ended on 25 December 2026 (IST).</p>
        <Link href="/products" className="mt-6 inline-block font-semibold underline">Browse Organic Jaipur products</Link>
      </div>
    </main>
  );
}
