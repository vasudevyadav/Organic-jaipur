import { prisma } from "@/lib/prisma";
import { reportIssue } from "@/lib/report-issue";

export async function checkoutAvailable() {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    await Promise.race([
      prisma.order.findFirst({ select: { id: true } }),
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new Error("Checkout read timed out")), 3000);
      }),
    ]);
    return true;
  } catch {
    reportIssue("database");
    return false;
  } finally {
    clearTimeout(timer);
  }
}
