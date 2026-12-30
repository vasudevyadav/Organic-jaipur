import { createHash } from "node:crypto";
import { reportIssue } from "@/lib/report-issue";
import { after, NextRequest, NextResponse } from "next/server";
import type { Order, OrderItem } from "@prisma/client";
import { prisma, getD1 } from "@/lib/prisma";
import { randomUUID } from "node:crypto";
import { checkoutSchema } from "@/lib/validation";
import { generateOrderNumber } from "@/lib/utils";
import { calculateShipping } from "@/lib/shipping";
import { getCurrentUser } from "@/lib/auth-customer";
import { calculateOrderDiscount, money } from "@/lib/discounts";
import { MANUAL_APPROVAL_CUSTOMER_MESSAGE, MAX_ORDER_DISCOUNT } from "@/lib/constants";
import { notifyAdminOfOrder } from "@/lib/admin-email";
import { sendOrderConfirmationEmail } from "@/lib/customer-email";

class CheckoutError extends Error {}

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const parsed = checkoutSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const data = parsed.data;

  const requestKey = request.headers.get("Idempotency-Key");

  if (!requestKey || !/^[a-f0-9-]{36}$/i.test(requestKey)) {
    return NextResponse.json(
      { error: "Invalid checkout request. Refresh the page." },
      { status: 400 }
    );
  }

  const requestHash = createHash("sha256")
    .update(JSON.stringify(data))
    .digest("hex");



  let writeStarted = false;
  let order: Order & { items: OrderItem[] };

  try {
    const user = await getCurrentUser();
    const customerId = user?.id ?? (data.customerEmail?.trim().toLowerCase() || data.customerPhone.replace(/\D/g, ""));
    order = await (async () => {
      const productIds = [...new Set(data.items.map((item) => item.productId))];
      const products = await prisma.product.findMany({ where: { id: { in: productIds } } });
      const productMap = new Map(products.map((product) => [product.id, product]));
      if (products.length !== productIds.length) throw new CheckoutError("Some items in your cart are no longer available.");

      const orderItems = data.items.map((item) => {
        const product = productMap.get(item.productId)!;
        if (!product.inStock) throw new CheckoutError(`Out of stock: ${product.name}`);
        if (!Number.isFinite(product.price) || product.price <= 0) throw new CheckoutError("A product has an invalid price.");
        return { productId: product.id, productName: product.name, unitPrice: money(product.price), unit: product.unit, weight: product.weight, quantity: item.quantity };
      });
      const subtotal = money(orderItems.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0));
      const totalWeight = orderItems.reduce((sum, item) => sum + Math.max(0, item.weight) * item.quantity, 0);

      let coupon = null;
      if (data.couponCode) {
        coupon = await prisma.coupon.findUnique({ where: { code: data.couponCode.trim().toUpperCase() } });
        if (!coupon || !coupon.active) throw new CheckoutError("This coupon code is not valid.");
        if (coupon.expiresAt && coupon.expiresAt <= new Date()) throw new CheckoutError("This coupon has expired.");
        if (coupon.minOrderValue != null && subtotal < coupon.minOrderValue) throw new CheckoutError(`This coupon requires a minimum order of ₹${coupon.minOrderValue}.`);
        if (!Number.isFinite(coupon.value) || coupon.value < 0 || (coupon.type === "PERCENT" && coupon.value > 100)) throw new CheckoutError("This coupon has an invalid discount.");
        const customerOrderWhere = user
          ? { userId: user.id }
          : data.customerEmail
            ? { customerEmail: data.customerEmail }
            : { customerPhone: data.customerPhone };
        const [totalUses, priorOrders] = await Promise.all([
          prisma.couponUsage.count({ where: { couponId: coupon.id } }),
          coupon.firstOrderOnly
            ? prisma.order.count({ where: { ...customerOrderWhere, status: { not: "PAYMENT_PENDING" } } })
            : Promise.resolve(0),
        ]);
        if (coupon.usageLimit != null && totalUses >= coupon.usageLimit) throw new CheckoutError("This coupon has reached its usage limit.");
        if (coupon.firstOrderOnly && priorOrders > 0) throw new CheckoutError("This coupon is only available on a first order.");
      }

      const pricing = calculateOrderDiscount({ subtotal, coupon, paymentMethod: data.paymentMethod });
      const shippingFee = money(calculateShipping({ city: data.city, state: data.state, orderValue: subtotal, totalWeight }).shippingCharge);
      if (!Number.isFinite(shippingFee) || shippingFee < 0) throw new CheckoutError("Shipping could not be calculated.");
      const total = money(subtotal - pricing.finalDiscount + shippingFee);
      if (total < 0) throw new CheckoutError("The order total is invalid.");
      const approvalReason = pricing.requiresManualApproval
        ? `Calculated discount ₹${pricing.finalDiscount.toFixed(2)} exceeds the maximum allowed discount of ₹${MAX_ORDER_DISCOUNT.toFixed(2)}.` : null;

      const db = getD1();
      const id = randomUUID();
      const orderNumber = generateOrderNumber();
      const now = new Date().toISOString().replace("Z", "+00:00");
      const status = pricing.requiresManualApproval
        ? "MANUAL_APPROVAL_REQUIRED"
        : data.paymentMethod === "RAZORPAY"
          ? "PAYMENT_PENDING"
          : "PENDING";

      const statements = [
        db.prepare(`
          INSERT INTO "Order" (
            id, orderNumber, userId, status,
            paymentMethod, paymentStatus,
            subtotal, discount, shippingFee, total,
            couponCode, approvalReason,
            customerName, customerPhone, customerEmail,
            addressLine1, addressLine2, city, state,
            pincode, notes, createdAt, updatedAt
          ) VALUES (
            ?, ?, ?, ?, ?, 'PENDING',
            ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?,
            ?, ?, ?, ?
          )
        `).bind(
          id, orderNumber, user?.id ?? null, status,
          data.paymentMethod, subtotal, pricing.finalDiscount,
          shippingFee, total, coupon?.code ?? null,
          approvalReason, data.customerName,
          data.customerPhone,
          data.customerEmail?.trim().toLowerCase() || null,
          data.addressLine1, data.addressLine2 || null,
          data.city, data.state, data.pincode,
          data.notes || null, now, now
        ),
      ];

      for (const item of orderItems) {
        const product = productMap.get(item.productId)!;

        statements.push(
          db.prepare(`
            INSERT INTO "OrderItem" (
              id, orderId, productId, productName,
              unitPrice, unit, weight, quantity
            ) VALUES (
              ?,
              CASE WHEN EXISTS (
                SELECT 1 FROM "Product"
                WHERE id = ? AND inStock = 1
                  AND price = ? AND name = ?
                  AND unit = ? AND weight = ?
              ) THEN ? ELSE NULL END,
              ?, ?, ?, ?, ?, ?
            )
          `).bind(
            randomUUID(),
            product.id, product.price, product.name,
            product.unit, product.weight, id,
            product.id,
            item.productName, item.unitPrice,
            item.unit, item.weight, item.quantity
          )
        );
      }

      if (coupon) {
        statements.push(
          db.prepare(`
            INSERT INTO "CouponUsage" (
              id, couponId, orderId, customerId, createdAt
            ) VALUES (?, ?, ?, ?, ?)
          `).bind(
            randomUUID(), coupon.id, id, customerId, now
          )
        );
      }


      statements.push(
        db.prepare(
          `INSERT INTO "CheckoutRequest"
          (requestKey, requestHash, orderId)
          VALUES (?, ?, ?)`
        ).bind(requestKey, requestHash, id)
      );

      writeStarted = true;

      await db.batch(statements);

      return await prisma.order.findUniqueOrThrow({
        where: { id },
        include: { items: true },
      });
    })();

  } catch (error) {
    if (error instanceof CheckoutError) return NextResponse.json({ error: error.message }, { status: 400 });
    reportIssue("checkout");
    // Never offer a second submission if a write might have committed.
    if (!writeStarted) return NextResponse.json({ codOnly: true }, { status: 503 });
    console.error("Order creation failed", error);
    return NextResponse.json({ error: "Order creation could not be confirmed. Please contact support before ordering again." }, { status: 500 });
  }

  if (order.status === "MANUAL_APPROVAL_REQUIRED") {
    after(async () => {
      await Promise.allSettled([
        notifyAdminOfOrder(order).catch((error) => console.error("Order notification failed", error)),
        sendOrderConfirmationEmail(order).catch((error) => console.error("Order confirmation email failed", error)),
      ]);
    });
    return NextResponse.json({ order, requiresManualApproval: true, message: MANUAL_APPROVAL_CUSTOMER_MESSAGE }, { status: 201 });
  }

  if (data.paymentMethod === "RAZORPAY") {
    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!keyId || !keySecret) {
      reportIssue("payment");
      return NextResponse.json({ order, error: "Online payments are temporarily unavailable." }, { status: 503 });
    }
    try {
      const expectedAmount = Math.round(order.total * 100);
      const response = await fetch("https://api.razorpay.com/v1/orders", {
        method: "POST", headers: { Authorization: `Basic ${Buffer.from(`${keyId}:${keySecret}`).toString("base64")}`, "Content-Type": "application/json" },
        body: JSON.stringify({ amount: expectedAmount, currency: "INR", receipt: order.orderNumber, partial_payment: false, notes: { local_order_id: order.id } }), cache: "no-store",
      });
      const paymentOrder = await response.json().catch(() => null);
      if (
        !response.ok ||
        !paymentOrder?.id ||
        paymentOrder.amount !== expectedAmount ||
        paymentOrder.currency !== "INR" ||
        paymentOrder.receipt !== order.orderNumber
      ) {
        throw new Error("Razorpay returned invalid order details");
      }
      order = await prisma.order.update({ where: { id: order.id }, data: { razorpayOrderId: paymentOrder.id }, include: { items: true } });
      return NextResponse.json({ order, payment: { keyId, razorpayOrderId: paymentOrder.id, amount: paymentOrder.amount, currency: "INR" } }, { status: 201 });
    } catch (error) {
      reportIssue("payment");
      console.error("Payment initialization failed", error);

      return NextResponse.json({ order, error: "Payment initialization could not be confirmed. Please contact support before trying again." }, { status: 502 });
    }
  }

  after(async () => {
    await Promise.allSettled([
      notifyAdminOfOrder(order).catch((error) => console.error("Order notification failed", error)),
      sendOrderConfirmationEmail(order).catch((error) => console.error("Order confirmation email failed", error)),
    ]);
  });
  return NextResponse.json({ order }, { status: 201 });
}
