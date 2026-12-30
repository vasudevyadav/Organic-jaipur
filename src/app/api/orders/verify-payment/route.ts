import { createHmac, timingSafeEqual } from "node:crypto";
import { after, NextRequest, NextResponse } from "next/server";
import { prisma, getD1 } from "@/lib/prisma";
import { notifyAdminOfOrder } from "@/lib/admin-email";
import { sendOrderConfirmationEmail } from "@/lib/customer-email";

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const { orderNumber, razorpayPaymentId, razorpayOrderId, razorpaySignature } = body ?? {};
  if (![orderNumber, razorpayPaymentId, razorpayOrderId, razorpaySignature].every((value) => typeof value === "string" && value.length > 0)) {
    return NextResponse.json({ error: "Invalid payment response." }, { status: 400 });
  }

  const order = await prisma.order.findUnique({ where: { orderNumber } });
  const secret = process.env.RAZORPAY_KEY_SECRET;
  if (!order?.razorpayOrderId || !secret || order.paymentMethod !== "RAZORPAY") {
    return NextResponse.json({ error: "Payment order not found." }, { status: 404 });
  }
  if (razorpayOrderId !== order.razorpayOrderId) {
    return NextResponse.json({ error: "Payment order mismatch." }, { status: 400 });
  }
  if (order.status === "MANUAL_APPROVAL_REQUIRED" || order.status === "REJECTED" || order.status === "CANCELLED") {
    return NextResponse.json({ error: "This order is not eligible for automatic confirmation." }, { status: 409 });
  }
  const expected = createHmac("sha256", secret).update(`${order.razorpayOrderId}|${razorpayPaymentId}`).digest("hex");
  const expectedBuffer = Buffer.from(expected, "utf8");
  const receivedBuffer = Buffer.from(razorpaySignature, "utf8");
  const valid = expectedBuffer.length === receivedBuffer.length && timingSafeEqual(expectedBuffer, receivedBuffer);

  if (!valid) {
    return NextResponse.json({ error: "Payment verification failed." }, { status: 400 });
  }

  if (order.paymentStatus === "PAID") {
    if (order.razorpayPaymentId === razorpayPaymentId) {
      return NextResponse.json({ success: true, orderNumber });
    }
    return NextResponse.json({ error: "This order already has a verified payment." }, { status: 409 });
  }


  if (
    order.status !== "PAYMENT_PENDING" ||
    order.paymentStatus !== "PENDING"
  ) {
    return NextResponse.json(
      { error: "This order requires manual payment review." },
      { status: 409 }
    );
  }

  const keyId = process.env.RAZORPAY_KEY_ID;
  if (!keyId) {
    return NextResponse.json({ error: "Payment verification is temporarily unavailable." }, { status: 503 });
  }
  const paymentResponse = await fetch(
    `https://api.razorpay.com/v1/payments/${encodeURIComponent(razorpayPaymentId)}`,
    {
      headers: { Authorization: `Basic ${Buffer.from(`${keyId}:${secret}`).toString("base64")}` },
      cache: "no-store",
    },
  );
  const payment = await paymentResponse.json().catch(() => null);
  const expectedAmount = Math.round(order.total * 100);
  if (!paymentResponse.ok) {
    return NextResponse.json({ error: "Could not confirm the payment status. Please contact support." }, { status: 502 });
  }
  if (
    payment?.order_id !== order.razorpayOrderId ||
    payment?.amount !== expectedAmount ||
    payment?.currency !== "INR"
  ) {
    return NextResponse.json({ error: "Payment details do not match this order." }, { status: 409 });
  }
  if (payment?.status !== "captured" || payment?.captured !== true) {
    return NextResponse.json({ error: "Payment has not been captured yet. Please do not retry; contact support." }, { status: 409 });
  }

  const db = getD1();
  const now = new Date().toISOString().replace("Z", "+00:00");

  const statements = [
    db.prepare(`
      UPDATE "Order"
      SET paymentStatus = 'PAID',
          status = 'CONFIRMED',
          razorpayPaymentId = ?,
          updatedAt = ?
      WHERE id = ?
        AND paymentMethod = 'RAZORPAY'
        AND paymentStatus = 'PENDING'
        AND status = 'PAYMENT_PENDING'
        AND razorpayOrderId = ?
        AND razorpayPaymentId IS NULL
        AND total = ?
    `).bind(
      razorpayPaymentId,
      now,
      order.id,
      order.razorpayOrderId,
      order.total
    ),
  ];

  let changed: number;

  try {
    const results = await db.batch(statements);
    changed = results[0].meta.changes;
  } catch (error) {
    console.error("Payment confirmation batch failed", error);
    return NextResponse.json(
      { error: "Payment requires manual verification. Please do not pay again." },
      { status: 503 }
    );
  }

  const confirmedOrder = await prisma.order.findUnique({
    where: { id: order.id },
    include: { items: true },
  });

  if (
    !confirmedOrder ||
    confirmedOrder.paymentStatus !== "PAID" ||
    confirmedOrder.razorpayPaymentId !== razorpayPaymentId
  ) {
    return NextResponse.json(
      { error: "Payment requires manual review. Please do not pay again." },
      { status: 409 }
    );
  }

  if (changed !== 1) {
    return NextResponse.json({ success: true, orderNumber });
  }

  after(async () => {
    await Promise.allSettled([
      notifyAdminOfOrder(confirmedOrder).catch((error) => console.error("Paid order notification failed", error)),
      sendOrderConfirmationEmail(confirmedOrder).catch((error) => console.error("Paid order confirmation email failed", error)),
    ]);
  });
  return NextResponse.json({ success: true, orderNumber });
}
