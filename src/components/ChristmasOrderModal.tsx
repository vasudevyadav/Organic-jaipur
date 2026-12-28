"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useCart } from "@/lib/cart";
import { formatPrice, productDisplayName, safeImageUrl } from "@/lib/utils";

type OfferProduct = {
  id: string;
  slug: string;
  name: string;
  price: number;
  unit: string;
  weight: number;
  imageUrl: string;
  inStock: boolean;
};

const SESSION_KEY = "oj_new_year_offer_seen";

export default function NewYearOrderModal({ products = [] }: { products?: OfferProduct[] }) {
  const router = useRouter();
  const { addItem } = useCart();
  const [loadedProducts, setLoadedProducts] = useState(products);
  const availableProducts = loadedProducts.filter((product) => product.inStock);
  const [isOpen, setIsOpen] = useState(false);
  const [selectedId, setSelectedId] = useState(availableProducts[0]?.id ?? "");
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  const selectedProduct = availableProducts.find((product) => product.id === selectedId) ?? availableProducts[0];

  useEffect(() => {
    if (loadedProducts.length > 0) return;
    const controller = new AbortController();
    fetch("/api/products?inStock=true&sort=name_asc", { signal: controller.signal })
      .then(async (response) => response.ok ? response.json() : null)
      .then((data) => {
        if (Array.isArray(data?.products)) setLoadedProducts(data.products.slice(0, 12));
      })
      .catch((error: unknown) => {
        if (!(error instanceof Error && error.name === "AbortError")) console.error("Could not load quick-order products", error);
      });
    return () => controller.abort();
  }, [loadedProducts.length]);

  useEffect(() => {
    function openOrderModal() {
      window.sessionStorage.setItem(SESSION_KEY, "true");
      setIsOpen(true);
      setAdded(false);
    }

    window.addEventListener("open-quick-order", openOrderModal);
    return () => window.removeEventListener("open-quick-order", openOrderModal);
  }, []);

  useEffect(() => {
    if (availableProducts.length === 0 || window.sessionStorage.getItem(SESSION_KEY)) return;

    function checkScrollProgress() {
      const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (scrollableHeight > 0 && window.scrollY / scrollableHeight >= 0.3) {
        window.sessionStorage.setItem(SESSION_KEY, "true");
        setIsOpen(true);
        window.removeEventListener("scroll", checkScrollProgress);
      }
    }

    window.addEventListener("scroll", checkScrollProgress, { passive: true });
    checkScrollProgress();
    return () => window.removeEventListener("scroll", checkScrollProgress);
  }, [availableProducts.length]);

  useEffect(() => {
    if (!isOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setIsOpen(false);
    }

    window.addEventListener("keydown", closeOnEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [isOpen]);

  if (!isOpen || !selectedProduct) return null;

  function addSelectedProduct(goToCheckout: boolean) {
    if (!selectedProduct) return;
    addItem({
      productId: selectedProduct.id,
      slug: selectedProduct.slug,
      name: selectedProduct.name,
      price: selectedProduct.price,
      unit: selectedProduct.unit,
      weight: selectedProduct.weight,
      imageUrl: selectedProduct.imageUrl,
    }, quantity);

    if (goToCheckout) {
      setIsOpen(false);
      router.push("/checkout");
      return;
    }

    setAdded(true);
    window.setTimeout(() => setAdded(false), 2500);
  }

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-forest-950/75 p-3 backdrop-blur-sm sm:p-5"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) setIsOpen(false);
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="new-year-offer-title"
        className="relative max-h-[90dvh] w-full max-w-[22rem] overflow-y-auto rounded-2xl bg-[#fffaf0] shadow-2xl sm:max-h-[92vh] sm:max-w-3xl sm:rounded-[2rem]"
      >
        <button
          type="button"
          onClick={() => setIsOpen(false)}
          className="absolute top-3 right-3 z-10 grid size-9 place-items-center rounded-full border border-forest-900/10 bg-white/90 text-xl text-forest-900 shadow-sm transition hover:rotate-90 sm:top-4 sm:right-4 sm:size-10"
          aria-label="Close New Year offer"
        >
          ×
        </button>

        <div className="grid md:grid-cols-[.86fr_1.14fr]">
          <div className="relative overflow-hidden bg-forest-900 p-4 text-white sm:min-h-52 sm:p-9">
            <div className="absolute -top-16 -right-16 size-52 rounded-full border-[28px] border-honey-400/15" />
            <div className="absolute -bottom-20 -left-20 size-56 rounded-full bg-terracotta-500/20 blur-2xl" />
            <div className="relative">
              <p className="text-[9px] font-bold tracking-[.2em] text-honey-400 uppercase sm:text-xs sm:tracking-[.24em]">New Year Special</p>
              <div className="mt-1 flex items-end gap-2 sm:mt-5">
                <span className="font-display text-4xl leading-none text-honey-400 sm:text-7xl">5%</span>
                <span className="pb-0.5 text-xs font-bold uppercase sm:pb-2 sm:text-lg">off prepaid orders, up to ₹50</span>
              </div>
              <h2 id="new-year-offer-title" className="mt-4 hidden max-w-none font-display text-3xl leading-tight sm:block">
                Start the new year with farm-fresh goodness.
              </h2>
              <p className="mt-3 hidden text-sm leading-6 text-white/75 sm:block">Online payment par 1 January tak. Final saving checkout par dikhegi.</p>
              <div className="mt-6 hidden flex-wrap gap-2 text-[11px] font-bold uppercase tracking-wide sm:flex">
                <span className="rounded-full bg-white/10 px-3 py-1.5">Free Jaipur delivery</span>
                <span className="rounded-full bg-white/10 px-3 py-1.5">Direct from farm</span>
              </div>
            </div>
          </div>

          <div className="p-3.5 sm:p-8">
            <p className="text-[10px] font-bold tracking-[.18em] text-terracotta-600 uppercase sm:text-xs">Quick New Year order</p>
            <div className="mt-2 flex items-center gap-2.5 rounded-xl border border-forest-900/10 bg-white p-2 sm:mt-4 sm:gap-4 sm:rounded-2xl sm:p-3">
              <div className="relative size-14 shrink-0 overflow-hidden rounded-lg bg-cream sm:size-20 sm:rounded-xl">
                <Image src={safeImageUrl(selectedProduct.imageUrl)} alt={selectedProduct.name} fill sizes="(max-width: 639px) 56px, 80px" className="object-cover" />
              </div>
              <div className="min-w-0">
                <h3 className="line-clamp-1 font-display text-sm leading-tight text-forest-900 sm:text-lg">{productDisplayName(selectedProduct.name, selectedProduct.unit)}</h3>
                <p className="mt-0.5 text-xs text-forest-700 sm:mt-1 sm:text-sm">{selectedProduct.unit}</p>
                <p className="mt-0.5 text-sm font-bold text-terracotta-600 sm:mt-1 sm:text-base">{formatPrice(selectedProduct.price)}</p>
              </div>
            </div>

            <label className="mt-2.5 block text-[9px] font-bold tracking-[.12em] text-forest-700 uppercase sm:mt-5 sm:text-xs" htmlFor="offer-product">
              Choose product
            </label>
            <select
              id="offer-product"
              value={selectedProduct.id}
              onChange={(event) => {
                setSelectedId(event.target.value);
                setQuantity(1);
                setAdded(false);
              }}
              className="mt-1 w-full rounded-xl border border-forest-900/15 bg-white px-3 py-2 text-xs font-semibold text-forest-900 outline-none focus:border-terracotta-500 sm:mt-2 sm:px-4 sm:py-3 sm:text-sm"
            >
              {availableProducts.map((product) => (
                <option key={product.id} value={product.id}>
                  {productDisplayName(product.name, product.unit)} · {product.unit} · {formatPrice(product.price)}
                </option>
              ))}
            </select>

            <div className="mt-2.5 flex items-center justify-between sm:mt-5">
              <span className="text-[10px] font-bold tracking-[.12em] text-forest-700 uppercase sm:text-xs">Quantity</span>
              <div className="flex items-center rounded-full border border-forest-900/15 bg-white p-0.5 sm:p-1">
                <button type="button" onClick={() => setQuantity((value) => Math.max(1, value - 1))} className="grid size-7 place-items-center rounded-full hover:bg-cream sm:size-8" aria-label="Decrease quantity">−</button>
                <span className="w-9 text-center text-sm font-bold">{quantity}</span>
                <button type="button" onClick={() => setQuantity((value) => Math.min(50, value + 1))} className="grid size-7 place-items-center rounded-full hover:bg-cream sm:size-8" aria-label="Increase quantity">+</button>
              </div>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-2 sm:mt-6">
              <button type="button" onClick={() => addSelectedProduct(false)} className="rounded-full border border-forest-900 px-3 py-2 text-xs font-bold text-forest-900 transition hover:bg-forest-900 hover:text-white sm:px-4 sm:py-3 sm:text-sm">
                {added ? "Added ✓" : "Add to cart"}
              </button>
              <button type="button" onClick={() => addSelectedProduct(true)} className="rounded-full bg-honey-400 px-3 py-2 text-xs font-bold text-forest-950 shadow-[0_8px_24px_rgba(234,179,8,.25)] transition hover:-translate-y-0.5 hover:bg-honey-500 sm:px-4 sm:py-3 sm:text-sm">
                Buy now
              </button>
            </div>
            <Link href="/offers/new-year-2027" onClick={() => setIsOpen(false)} className="mt-2 block text-center text-[10px] font-semibold text-forest-700 underline underline-offset-4 sm:mt-4 sm:text-xs">
              Offer details &amp; terms
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
