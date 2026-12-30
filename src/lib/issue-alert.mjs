const lastAttempt = new Map();
const issues = {
  outage: "Two external checks of organicjaipur.store failed. Check the homepage, product API, domain and hosting.",
  recovered: "The storefront and catalog API are responding again. Checkout and payments have not been tested.",
  database: "Store data could not be loaded. Check database connectivity and Vercel logs.",
  checkout: "Order creation failed. Check checkout and database availability.",
  payment: "Payment setup failed. Check Razorpay settings and service status.",
  server: "A server request failed. Check the Vercel runtime logs.",
  backup: "Backup export failed. Check the database and export size, then retry.",
  daily: "Automatic backup failed on the Mac. Check disk space, Keychain, connectivity and backup configuration.",
  storage: "The Mac backup folder has reached its storage limit. Check available space and archive older files safely.",
};

export async function sendIssueAlert(kind) {
  if (!Object.hasOwn(issues, kind)) return false;
  const now = Date.now();
  if (now - (lastAttempt.get(kind) ?? 0) < 30 * 60 * 1000) return false;
  lastAttempt.set(kind, now);
  const to = (process.env.OJ_ALERT_EMAIL || process.env.ADMIN_NOTIFICATION_EMAIL || "")
    .split(",").map(address => address.trim()).filter(Boolean);
  const subject = "Organic Jaipur alert - " + kind;
  const text = issues[kind] + "\nDetected at " + new Date(now).toISOString();
  try {
    if (!to.length) throw new Error();
    const user = process.env.GMAIL_USER;
    const pass = process.env.GMAIL_APP_PASSWORD?.replace(/\s/g, "");
    if (user && pass) {
      const { default: mail } = await import("nodemailer");
      const transport = mail.createTransport({
        service: "gmail", auth: { user, pass }, connectionTimeout: 5000,
        greetingTimeout: 5000, socketTimeout: 10000,
      });
      await transport.sendMail({ from: user, to, subject, text });
    } else {
      const from = process.env.ORDER_EMAIL_FROM;
      const token = process.env.RESEND_API_KEY;
      if (!token || !from) throw new Error();
      const response = await fetch("https://api.resend.com/emails", {
        method: "POST", redirect: "error", signal: AbortSignal.timeout(8000),
        headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" },
        body: JSON.stringify({ from, to, subject, text }),
      });
      if (!response.ok) throw new Error();
    }
    return true;
  } catch {
    lastAttempt.delete(kind);
    console.error("Organic Jaipur email alert failed:", kind);
    return false;
  }
}
