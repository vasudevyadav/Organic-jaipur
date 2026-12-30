import { execSync } from "node:child_process";
import { PrismaClient } from "@prisma/client";
import { getDatabaseUrl } from "../src/lib/database-url";

// Creates the tables and starter catalogue in a brand-new database.
// Does nothing if the database already has a Product table with rows in it,
// so it never overwrites prices or products edited from the admin panel.
async function hasProducts() {
  const prisma = new PrismaClient({ datasourceUrl: getDatabaseUrl("migration") });
  try {
    const [{ found }] = await prisma.$queryRaw<{ found: boolean }[]>`
      SELECT to_regclass('public."Product"') IS NOT NULL AS found`;
    return found && (await prisma.product.count()) > 0;
  } finally {
    await prisma.$disconnect();
  }
}

async function main() {
  if (await hasProducts()) {
    console.log("Database already has products. Nothing to set up.");
    return;
  }
  execSync("prisma migrate deploy", { stdio: "inherit" });
  execSync("tsx prisma/seed.ts", { stdio: "inherit" });
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
