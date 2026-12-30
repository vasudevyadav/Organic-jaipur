import { reportIssue } from "@/lib/report-issue";
import { NextRequest } from "next/server";
import { SESSION_COOKIE, isValidAdminToken } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(request: NextRequest) {
  const headers = { "Cache-Control": "private, no-store" };
  if (!(await isValidAdminToken(request.cookies.get(SESSION_COOKIE)?.value))) {
    return new Response(null, { status: 401, headers });
  }
  if (request.headers.get("X-OJ-Backup") !== "1" ||
      (request.headers.has("origin") && request.headers.get("origin") !== request.nextUrl.origin)) {
    return new Response(null, { status: 403, headers });
  }

  try {
    const [products, customers, addresses, orders, orderItems, reviews, coupons, couponUsage, messages] =
      await prisma.$transaction([
        prisma.product.findMany(),
        prisma.user.findMany({ select: {
          id: true, name: true, phone: true, email: true, createdAt: true, updatedAt: true,
        } }),
        prisma.address.findMany(),
        prisma.order.findMany(),
        prisma.orderItem.findMany(),
        prisma.review.findMany(),
        prisma.coupon.findMany(),
        prisma.couponUsage.findMany(),
        prisma.contactSubmission.findMany(),
      ], { isolationLevel: "RepeatableRead" });

    return Response.json({
      version: 1, exportedAt: new Date(), products, customers, addresses, orders,
      orderItems, reviews, coupons, couponUsage, messages,
    }, { headers });
  } catch {
    reportIssue("backup");
    return new Response(null, { status: 503, headers });
  }
}
