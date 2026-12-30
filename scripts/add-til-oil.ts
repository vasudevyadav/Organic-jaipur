import { access } from "node:fs/promises";
import { PrismaClient } from "@prisma/client";
import { getDatabaseUrl } from "../src/lib/database-url";
import { tilOilPacks } from "../prisma/til-oil";

async function main() {
  await Promise.all(tilOilPacks.map(({ imageUrl }) => access(`public${imageUrl}`)));
  const prisma = new PrismaClient({ datasourceUrl: getDatabaseUrl() });
  try {
    for (const product of tilOilPacks) {
      await prisma.product.upsert({
        where: { slug: product.slug },
        update: {},
        create: product,
      });
    }
    console.log(`Checked ${tilOilPacks.length} Til Oil packs.`);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch(() => {
  console.error("Could not add Til Oil packs. Check the product image and database connection.");
  process.exitCode = 1;
});
