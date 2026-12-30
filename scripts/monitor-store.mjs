// Run on a separate, always-on host. No admin credentials or database access.
import { setTimeout as delay } from "node:timers/promises";
import { sendIssueAlert } from "../src/lib/issue-alert.mjs";

const site = "https://organicjaipur.store";
async function probe() {
  try {
    const options = { signal: AbortSignal.timeout(15000), redirect: "error", cache: "no-store" };
    const [home, api] = await Promise.all([
      fetch(site, options), fetch(site + "/api/products?ids=health-check", options),
    ]);
    if (!home.ok || !api.ok || !(await home.text()).includes("Organic Jaipur")) return "outage";
    const data = await api.json();
    if (!Array.isArray(data.products)) return "outage";
    return data.stale ? "database" : null;
  } catch {
    return "outage";
  }
}

let incident = null;
do {
  let result = await probe();
  // An expired catalog is served once while the server refreshes it.
  if (result) {
    await delay(12000);
    result = await probe();
  }
  if (result && await sendIssueAlert(result)) incident = result;
  if (!result && incident && await sendIssueAlert("recovered")) incident = null;
  if (process.argv.includes("--once")) {
    process.exitCode = result ? 1 : 0;
    break;
  }
  await delay(5 * 60 * 1000);
} while (true);
