import { z } from "zod";
import { prisma } from "@/lib/prisma";

const label = z.string().trim().max(100).regex(/^[a-z0-9._ -]+$/i);
const visitSchema = z.object({
  source: label.optional().catch(undefined),
  referrer: label.optional().catch(undefined),
});

export async function POST(request: Request) {
  if (request.headers.get("sec-fetch-site") !== "same-origin") {
    return new Response(null, { status: 403 });
  }

  const data = visitSchema.safeParse(await request.json().catch(() => null));
  if (!data.success) return new Response(null, { status: 400 });

  const source = data.data.source?.toLowerCase();
  const referrer = data.data.referrer?.toLowerCase().replace(/^www\./, "");
  const search = referrer && /^(google\.[a-z.]+|bing\.com|search\.yahoo\.com|duckduckgo\.com)$/.test(referrer);
  const platform = referrer?.match(/(?:^|\.)(instagram|facebook|whatsapp)\.com$/)?.[1]
    ?? (referrer === "wa.me" ? "whatsapp" : undefined);

  await prisma.trafficVisit.create({
    data: { source: source ?? (search ? `Search · ${referrer}` : platform ?? referrer ?? "Direct / unknown") },
  });

  return new Response(null, { status: 204 });
}
