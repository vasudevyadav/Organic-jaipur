import { after } from "next/server";

export function reportIssue(kind: "database" | "checkout" | "payment" | "backup") {
  if (process.env.VERCEL_ENV !== "production") return;
  after(async () => {
    const { sendIssueAlert } = await import("./issue-alert.mjs");
    await sendIssueAlert(kind);
  });
}
