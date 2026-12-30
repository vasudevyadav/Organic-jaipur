type DatabaseConnectionPurpose = "migration" | "runtime";

export function getDatabaseUrl(
  purpose: DatabaseConnectionPurpose = "runtime",
): string {
  // Keep Prisma Postgres migrations and runtime on the same connection group.
  const direct = process.env.OJ_DATABASE_URL?.trim();
  const pooled = process.env.OJ_DATABASE_URL_POOLED?.trim();
  if (direct || pooled) {
    if (!direct) {
      throw new Error("Set OJ_DATABASE_URL for the OJ Prisma Postgres connection.");
    }
    return purpose === "runtime" && pooled ? pooled : direct;
  }

  const candidates =
    purpose === "migration"
      ? [
          // Migrations need a direct (non-pooled) connection: advisory locks
          // don't work reliably through a PgBouncer-style pooler.
          process.env.DATABASE_URL_UNPOOLED,
          process.env.POSTGRES_URL_NON_POOLING,
          process.env.DATABASE_URL,
          process.env.POSTGRES_URL,
          process.env.POSTGRES_PRISMA_URL,
        ]
      : [
          process.env.DATABASE_URL,
          process.env.POSTGRES_PRISMA_URL,
          process.env.POSTGRES_URL,
          process.env.DATABASE_URL_UNPOOLED,
          process.env.POSTGRES_URL_NON_POOLING,
        ];

  const url = candidates.find((candidate) => candidate?.trim());

  if (!url) {
    throw new Error(
      "Database connection is missing. Configure DATABASE_URL (recommended) or a Vercel Postgres URL environment variable.",
    );
  }

  return url;
}
