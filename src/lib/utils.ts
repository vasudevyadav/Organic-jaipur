import { BUSINESS } from "./constants";

export function formatPrice(price: number): string {
  return `₹${price.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
}

/** Encode each public-file path segment without encoding the `/` separators. */
export function safeImageUrl(url: string): string {
  if (!url.startsWith("/")) return url;
  const optimizedUrl =
    url.startsWith("/product/") &&
    !url.startsWith("/product/optimized/") &&
    !url.endsWith("/download.png") &&
    url.toLowerCase().endsWith(".png")
      ? `/product/optimized/${url.slice("/product/".length, -4)}.jpg`
      : url;

  return optimizedUrl
    .split("/")
    .map((segment) => {
      try {
        return encodeURIComponent(decodeURIComponent(segment));
      } catch {
        return encodeURIComponent(segment);
      }
    })
    .join("/");
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export function whatsappOrderLink(productName: string): string {
  const message = `Hi Organic Jaipur, I'd like to order: ${productName}. Please share availability and delivery details.`;
  return `https://wa.me/${BUSINESS.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

const ORDER_NUMBER_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function generateOrderNumber(): string {
  const datePart = new Date()
    .toISOString()
    .slice(0, 10)
    .replace(/-/g, "");
  const randomBytes = globalThis.crypto.getRandomValues(new Uint8Array(12));
  const suffix = Array.from(
    randomBytes,
    (byte) => ORDER_NUMBER_ALPHABET[byte % ORDER_NUMBER_ALPHABET.length]
  ).join("");
  return `OJ-${datePart}-${suffix}`;
}

export function formatDate(date: Date | string): string {
  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

/** Omit a separate pack label only when the full quantity is already in the name. */
export function productNameIncludesUnit(name: string, unit: string): boolean {
  const normalizedName = name.toLowerCase();
  const normalizedUnit = unit.toLowerCase().replace(/\s+/g, "");
  if (!normalizedUnit) return false;
  const escaped = normalizedUnit.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const quantityPattern = escaped.replace(/^(\d+(?:\\\.\d+)?)/, "$1\\s*");
  return new RegExp(`(?:^|[^0-9.])${quantityPattern}(?=$|[^a-z0-9])`).test(normalizedName);
}

/** Keep the pack size in its dedicated field instead of repeating it in the product title. */
export function productDisplayName(name: string, unit: string): string {
  const match = unit.trim().match(/^(\d+(?:\.\d+)?)\s*([a-zA-Z]+)$/);
  if (!match) return name;
  const [, quantity, label] = match;
  const escapedQuantity = quantity.replace(".", "\\.");
  const escapedLabel = label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return name
    .replace(new RegExp(`,?\\s*${escapedQuantity}\\s*${escapedLabel}\\s*$`, "i"), "")
    .trim();
}
