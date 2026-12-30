import type { CartItem } from "@/lib/cart";
import { BUSINESS } from "@/lib/constants";

export default function WhatsAppCart({ items, checkFirst = false }: {
  items: CartItem[];
  checkFirst?: boolean;
}) {
  if (!items.length) return null;
  const message = [
    "Hello Organic Jaipur,",
    checkFirst
      ? "I tried checking out. Please check for an existing order or payment before creating another order."
      : "I'd like to order these items.",
    ...items.map(item => `• ${item.name} (${item.unit}) × ${item.quantity}`),
    "Please confirm availability, final price and delivery charges.",
  ].join("\n");
  return (
    <div className="mt-4 text-center">
      <a
        href={`https://wa.me/${BUSINESS.whatsappNumber}?text=${encodeURIComponent(message)}`}
        target="_blank" rel="noopener noreferrer"
        className="block rounded-full border border-brand-700 px-4 py-3 text-sm font-semibold text-brand-800 hover:bg-brand-50"
      >
        {checkFirst ? "Check order on WhatsApp" : "Send cart on WhatsApp"}
      </a>
      <p className="mt-2 text-xs leading-5 text-forest-900/70">
        Send the message in WhatsApp. We’ll confirm stock, price and delivery before accepting your order.
      </p>
    </div>
  );
}
