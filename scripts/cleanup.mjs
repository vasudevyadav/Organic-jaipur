import { PrismaClient } from "@prisma/client";

const db = new PrismaClient();
const now = new Date();
const expired = { expiresAt: { lt: now } };
const oldTraffic = { createdAt: { lt: new Date(now.getTime() - 90 * 86400000) } };
const apply = process.argv.length === 3 && process.argv[2] === "--apply";

try {
  const [sessions, visits] = await db.$transaction(
    apply
      ? [
          db.session.deleteMany({ where: expired }),
          db.trafficVisit.deleteMany({ where: oldTraffic }),
        ]
      : [
          db.session.count({ where: expired }),
          db.trafficVisit.count({ where: oldTraffic }),
        ],
  );
  console.log(apply ? "Deleted" : "Preview", {
    expiredSessions: apply ? sessions.count : sessions,
    visitsOlderThan90Days: apply ? visits.count : visits,
  });
} catch (error) {
  console.error("Cleanup failed. Check database connectivity and permissions.", error.code ?? error.name);
  process.exitCode = 1;
} finally {
  await db.$disconnect();
}
