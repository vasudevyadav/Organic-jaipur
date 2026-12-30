import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { sendEmergencyCod } from "@/lib/admin-email";
import { checkoutAvailable } from "@/lib/checkout-availability";
import { getCatalog } from "@/lib/public-catalog";
import { reportIssue } from "@/lib/report-issue";
import { checkoutSchema } from "@/lib/validation";
import { calculateShipping } from "@/lib/shipping";
import { money } from "@/lib/discounts";

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const parsed = checkoutSchema.safeParse(body);
  if (!parsed.success || parsed.data.paymentMethod !== "COD" || parsed.data.couponCode) {
    return NextResponse.json({ error: "Check your details. Only COD without coupons is available." }, { status: 400 });
  }
  const data = parsed.data;
  if (await checkoutAvailable()) {
    return NextResponse.json({ restored: true }, { status: 409 });
  }

  const { products } = await getCatalog();
  const seen = new Set<string>();
  const lines: string[] = [];
  let subtotal = 0;
  let totalWeight = 0;
  for (const item of data.items) {
    const product = products.find(p => p.id === item.productId);
    if (!product?.inStock || seen.has(product.id) || !Number.isFinite(product.price) || product.price <= 0) {
      return NextResponse.json({ error: "Please check item availability with us on WhatsApp." }, { status: 400 });
    }
    seen.add(product.id);
    subtotal += money(product.price) * item.quantity;
    totalWeight += product.weight * item.quantity;
    lines.push(`${product.name} (${product.unit}) × ${item.quantity} at ₹${product.price}`);
  }
  subtotal = money(subtotal);
  const { shippingCharge } = calculateShipping({ ...data, orderValue: subtotal, totalWeight });
  const total = money(subtotal + shippingCharge);
  if (body.expectedTotal !== total) {
    return NextResponse.json({ error: "Cart prices have changed. Please confirm the total on WhatsApp." }, { status: 409 });
  }
  const reference = "COD-" + randomUUID().slice(0, 13).toUpperCase();
  const details = [
    reference, new Date().toISOString(),
    data.customerName, data.customerPhone, data.customerEmail,
    [data.addressLine1, data.addressLine2, data.city, data.state, data.pincode].filter(Boolean).join(", "),
    ...lines, `Estimated subtotal ₹${subtotal} + delivery ₹${shippingCharge} = ₹${total} COD`,
    data.notes && "Customer notes: " + data.notes,
  ].filter(Boolean).join("\n");
  const accepted = await sendEmergencyCod(reference, details).catch(() => false);
  if (!accepted) {
    reportIssue("checkout");
    return NextResponse.json({ error: "Unable to confirm delivery of the request." }, { status: 503 });
  }
  return NextResponse.json({ reference, pendingConfirmation: true }, { status: 202 });
}
