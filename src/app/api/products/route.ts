import { getCatalog, filterProducts } from "@/lib/public-catalog";
import { revalidateTag } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { productSchema } from "@/lib/validation";
import { slugify } from "@/lib/utils";

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const { products: catalog, stale } = await getCatalog();
  const ids = (params.get("ids") ?? "").split(",").filter(Boolean).slice(0, 50);
  const slugs = (params.get("slugs") ?? "").split(",").filter(Boolean).slice(0, 50);
  const products = params.has("ids") || params.has("slugs")
    ? catalog.filter(p => ids.includes(p.id) || slugs.includes(p.slug))
    : filterProducts(catalog, Object.fromEntries(params));
  return NextResponse.json({ products, stale });
}

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const parsed = productSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const data = parsed.data;
  const baseSlug = slugify(data.name);
  let slug = baseSlug;
  let suffix = 1;
  while (await prisma.product.findUnique({ where: { slug } })) {
    slug = `${baseSlug}-${suffix++}`;
  }

  const product = await prisma.product.create({
    data: { ...data, slug },
  });

  revalidateTag("public-catalog", "max");
  return NextResponse.json({ product }, { status: 201 });
}
