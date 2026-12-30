import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

type Props = { params: Promise<{ orderNumber: string }> };

export async function GET(_request: NextRequest, { params }: Props) {
  const { orderNumber } = await params;

  const order = await prisma.order.findUnique({
    where: { orderNumber },
    select: {
      orderNumber: true,
      status: true,
      paymentStatus: true,
    },
  });

  return NextResponse.json(
    order ? { order } : { error: "Order not found" },
    {
      status: order ? 200 : 404,
      headers: { "Cache-Control": "private, no-store" },
    },
  );
}
