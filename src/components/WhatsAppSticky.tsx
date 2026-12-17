"use client";

import { BUSINESS } from "@/lib/constants";
import { WhatsAppIcon } from "@/components/icons";

export default function WhatsAppSticky() {
  return (
    <aside
      aria-label="Quick order options"
      className="fixed inset-x-0 bottom-0 z-50 flex shadow-[0_-6px_24px_rgba(0,0,0,.16)] sm:inset-x-auto sm:top-1/2 sm:right-0 sm:bottom-auto sm:-translate-y-1/2 sm:flex-col sm:gap-1.5 sm:shadow-none"
    >
      <a
        href={`tel:+91${BUSINESS.phone}`}
        aria-label={`Call Organic Jaipur at ${BUSINESS.phoneDisplay} to book an order`}
        className="flex min-h-16 flex-1 flex-col items-center justify-center gap-0.5 bg-[#ed4b50] px-3 py-2 text-white transition hover:bg-[#d93e43] sm:size-[3.75rem] sm:min-h-0 sm:flex-none sm:rounded-l-xl sm:shadow-lg sm:shadow-black/15"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="size-6 shrink-0" aria-hidden="true">
          <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.9.33 1.78.62 2.63a2 2 0 0 1-.45 2.11L8 9.73a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.85.29 1.73.5 2.63.62A2 2 0 0 1 22 16.92Z" />
        </svg>
        <span className="min-w-0 leading-tight sm:hidden">
          <span className="block whitespace-nowrap text-sm font-extrabold">Call</span>
        </span>
      </a>

      <a
        href={`https://wa.me/${BUSINESS.whatsappNumber}?text=${encodeURIComponent("Hi Organic Jaipur, I would like to place an order. Please help me choose a product.")}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Book an order with Organic Jaipur on WhatsApp"
        className="flex min-h-16 flex-1 flex-col items-center justify-center gap-0.5 border-x border-white/20 bg-[#25D366] px-3 py-2 text-white transition hover:bg-[#20bd5a] sm:size-[3.75rem] sm:min-h-0 sm:flex-none sm:rounded-l-xl sm:border sm:border-r-0 sm:shadow-lg sm:shadow-black/15"
      >
        <WhatsAppIcon className="size-6 shrink-0" />
        <span className="min-w-0 leading-tight sm:hidden">
          <span className="block whitespace-nowrap text-sm font-extrabold">WhatsApp</span>
        </span>
      </a>

      <button
        type="button"
        onClick={() => window.dispatchEvent(new Event("open-quick-order"))}
        aria-label="Open the quick order form"
        className="flex min-h-16 flex-1 flex-col items-center justify-center gap-0.5 bg-[#f47a2f] px-3 py-2 text-white transition hover:bg-[#df6821] sm:size-[3.75rem] sm:min-h-0 sm:flex-none sm:rounded-l-xl sm:shadow-lg sm:shadow-black/15"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="size-7 shrink-0" aria-hidden="true">
          <rect x="3" y="5" width="18" height="16" rx="2" />
          <path d="M16 3v4M8 3v4M3 10h18" />
          <path d="m8 15 2 2 5-5" />
        </svg>
        <span className="min-w-0 leading-tight sm:hidden">
          <span className="block whitespace-nowrap text-sm font-extrabold">Book</span>
        </span>
      </button>
    </aside>
  );
}
