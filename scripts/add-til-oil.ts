import { access } from "node:fs/promises";
import { PrismaClient } from "@prisma/client";
import { getDatabaseUrl } from "../src/lib/database-url";
import { tilOilPacks } from "../prisma/til-oil";

async function main() {
  await Promise.all(tilOilPacks.map(({ imageUrl }) => access(`public${imageUrl}`)));
  const prisma = new PrismaClient({ datasourceUrl: getDatabaseUrl() });
  try {
    const result = await prisma.product.createMany({
      data: tilOilPacks,
      skipDuplicates: true,
    });
    console.log(`Added ${result.count} new Til Oil packs.`);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch(() => {
  console.error("Could not add Til Oil packs. Check the product image and database connection.");
  process.exitCode = 1;
});
