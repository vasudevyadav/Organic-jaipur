import { getCatalog } from "@/lib/public-catalog";
import CatalogNotice from "@/components/CatalogNotice";
import Link from "next/link";
import ProductCard from "@/components/ProductCard";
import type { CategoryValue } from "@/lib/constants";
import { whatsappOrderLink } from "@/lib/utils";

export default async function JaipurProductGuide({
  title, description, category, processHref,
}: {
  title: string;
  description: string;
  category: CategoryValue;
  processHref: string;
}) {
  const { products: catalog, stale } = await getCatalog();
  const products = catalog.filter(p => p.category === category).sort((a,b) =>
    Number(b.inStock) - Number(a.inStock) || Number(b.featured) - Number(a.featured) || a.slug.localeCompare(b.slug)
  );

  return (
    <main className="mx-auto max-w-6xl px-5 py-12 text-forest-900">
      <CatalogNotice stale={stale} />
      <h1 className="font-display text-4xl sm:text-5xl">{title}</h1>
      <p className="mt-4 max-w-3xl leading-7">{description}</p>
      <div className="mt-5 flex flex-wrap gap-4">
        <Link href={processHref} className="underline">Read about sourcing and preparation</Link>
        <a href={whatsappOrderLink(title)} className="font-semibold underline">Ask or order on WhatsApp</a>
      </div>
      <h2 className="mt-10 font-display text-3xl">Pack sizes and current prices</h2>
      {products.length ? (
        <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => <ProductCard key={product.id} product={product} />)}
        </div>
      ) : <p className="mt-4">Contact us to check current availability.</p>}
      <h2 className="mt-10 font-display text-3xl">Before ordering</h2>
      <dl className="mt-4 space-y-4">
        <div>
          <dt className="font-semibold">How can I compare pack prices?</dt>
          <dd>Compare the current product price against the net quantity on each product page. When comparing different sizes, convert them to the same unit first.</dd>
        </div>
        <div>
          <dt className="font-semibold">Can I ask about a batch or organic certification?</dt>
          <dd>Ask for documentation for the exact product and batch. See our <Link href="/quality-promise" className="underline">Quality Promise</Link> for details.</dd>
        </div>
        <div>
          <dt className="font-semibold">Is Jaipur delivery available?</dt>
          <dd>See the <Link href="/shipping-policy" className="underline">shipping policy</Link> for coverage and charges.</dd>
        </div>
      </dl>
    </main>
  );
}
