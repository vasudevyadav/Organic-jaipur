import { reportIssue } from "@/lib/report-issue";
import { NextRequest } from "next/server";
import { SESSION_COOKIE, isValidAdminToken } from "@/lib/auth";
import { getD1 } from "@/lib/prisma";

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
    const db = getD1();

    const queries = [
      'SELECT * FROM "Product"',
      'SELECT id, name, phone, email, createdAt, updatedAt FROM "User"',
      'SELECT * FROM "Address"',
      'SELECT * FROM "Order"',
      'SELECT * FROM "OrderItem"',
      'SELECT * FROM "Review"',
      'SELECT * FROM "Coupon"',
      'SELECT * FROM "CouponUsage"',
      'SELECT * FROM "ContactSubmission"',
    ];

    const results = await db.batch(
      queries.map(query => db.prepare(query))
    );

    const [
      products, customers, addresses, orders,
      orderItems, reviews, coupons, couponUsage,
      messages
    ] = results.map(result => result.results);

    return Response.json({
      version: 1, exportedAt: new Date(), products, customers, addresses, orders,
      orderItems, reviews, coupons, couponUsage, messages,
    }, { headers });
  } catch {
    reportIssue("backup");
    return new Response(null, { status: 503, headers });
  }
}
