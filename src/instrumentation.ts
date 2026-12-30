import type { Instrumentation } from "next";

export const onRequestError: Instrumentation.onRequestError = async () => {
  if (process.env.NEXT_RUNTIME !== "nodejs" || process.env.VERCEL_ENV !== "production") return;
  const { sendIssueAlert } = await import("./lib/issue-alert.mjs");
  await sendIssueAlert("server");
};
