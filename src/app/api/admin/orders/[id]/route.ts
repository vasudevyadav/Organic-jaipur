import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { ORDER_STATUSES } from "@/lib/constants";

type Params = { params: Promise<{ id: string }> };

export async function GET(_request: NextRequest, { params }: Params) {
  const order = await prisma.order.findUnique({ where: { id: (await params).id }, include: { items: true } });
  return order ? NextResponse.json({ order }) : NextResponse.json({ error: "Order not found" }, { status: 404 });
}

export async function PATCH(request: NextRequest, { params }: Params) {
  const { id } = await params;
  const body = await request.json().catch(() => null);
  const existing = await prisma.order.findUnique({ where: { id } });
  if (!existing) return NextResponse.json({ error: "Order not found" }, { status: 404 });

  if (body?.action === "APPROVE") {
    if (existing.status !== "MANUAL_APPROVAL_REQUIRED") return NextResponse.json({ error: "Only held orders can be approved." }, { status: 409 });
    const note = typeof body.note === "string" ? body.note.trim().slice(0, 500) : "";
    const order = await prisma.order.update({ where: { id }, data: {
      status: existing.paymentMethod === "RAZORPAY" && existing.paymentStatus !== "PAID" ? "PAYMENT_PENDING" : "CONFIRMED",
      approvedBy: process.env.ADMIN_APPROVER_NAME || "Admin", approvedAt: new Date(), approvalNote: note || null,
    }, include: { items: true } });
    return NextResponse.json({ order });
  }

  if (body?.action === "REJECT") {
    if (existing.status !== "MANUAL_APPROVAL_REQUIRED") return NextResponse.json({ error: "Only held orders can be rejected." }, { status: 409 });
    const reason = typeof body.reason === "string" ? body.reason.trim().slice(0, 500) : "";
    if (!reason) return NextResponse.json({ error: "A rejection reason is required." }, { status: 400 });
    if (
      existing.paymentStatus !== "PENDING" ||
      existing.razorpayPaymentId ||
      existing.razorpayOrderId
    ) {
      return NextResponse.json({
        error: "Payment reconciliation is required before rejection or refund."
      }, { status: 409 });
    }
    const order = await prisma.order.update({ where: { id }, data: { status: "REJECTED", rejectionReason: reason }, include: { items: true } });
    return NextResponse.json({ order });
  }

  if (!body || typeof body.status !== "string" || !ORDER_STATUSES.includes(body.status)) return NextResponse.json({ error: `status must be one of: ${ORDER_STATUSES.join(", ")}` }, { status: 400 });
  if (existing.status === "MANUAL_APPROVAL_REQUIRED") return NextResponse.json({ error: "Use Approve or Reject for a held order." }, { status: 409 });
  if (
    existing.paymentMethod === "RAZORPAY" &&
    existing.paymentStatus !== "PAID" &&
    !["PAYMENT_PENDING", "CANCELLED", "REJECTED"].includes(body.status)
  ) {
    return NextResponse.json(
      { error: "An unpaid Razorpay order cannot be confirmed, packed, dispatched, delivered, or refunded." },
      { status: 409 },
    );
  }
  const transitions: Record<string, string[]> = {
    PENDING: ["CONFIRMED", "CANCELLED"],
    PAYMENT_PENDING: [],
    CONFIRMED: ["PACKED", "CANCELLED"],
    PACKED: ["OUT_FOR_DELIVERY"],
    OUT_FOR_DELIVERY: ["DELIVERED"],
    DELIVERED: [],
    CANCELLED: [],
    REJECTED: [],
    REFUNDED: [],
  };

  if (body.status === existing.status) {
    const order = await prisma.order.findUnique({
      where: { id }, include: { items: true }
    });
    return NextResponse.json({ order });
  }

  if (!(transitions[existing.status] || []).includes(body.status)) {
    return NextResponse.json({
      error: "Invalid order status transition."
    }, { status: 409 });
  }

  if (
    body.status === "CANCELLED" &&
    (existing.paymentStatus !== "PENDING" ||
     existing.razorpayOrderId ||
     existing.razorpayPaymentId)
  ) {
    return NextResponse.json({
      error: "Payment reconciliation required before cancellation."
    }, { status: 409 });
  }

  const result = await prisma.order.updateMany({
    where: {
      id,
      status: existing.status,
      paymentStatus: existing.paymentStatus,
      updatedAt: existing.updatedAt,
    },
    data: { status: body.status },
  });

  if (result.count !== 1) {
    return NextResponse.json({
      error: "Order changed. Refresh and try again."
    }, { status: 409 });
  }

  const order = await prisma.order.findUnique({
    where: { id }, include: { items: true }
  });
  return NextResponse.json({ order });
}

export async function DELETE(request: NextRequest, { params }: Params) {
  const { id } = await params;
  const body = await request.json().catch(() => null);
  if (typeof body?.orderNumber !== "string" || !body.orderNumber.trim()) {
    return NextResponse.json({ error: "Confirm the order number." }, { status: 400 });
  }

  // Check eligibility in the delete itself in case payment or delivery changed.
  const result = await prisma.order.deleteMany({
    where: {
      id,
      orderNumber: body.orderNumber.trim(),
      paymentMethod: "COD",
      paymentStatus: "PENDING",
      status: { in: ["CANCELLED", "REJECTED"] },
      couponCode: null,
      razorpayPaymentId: null,
      razorpayOrderId: null,
    },
  });
  if (!result.count) {
    return NextResponse.json({ error: "Order missing or no longer eligible." }, { status: 409 });
  }
  return new NextResponse(null, { status: 204 });
}
