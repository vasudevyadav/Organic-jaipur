"use client";

import { useEffect } from "react";

let recorded = false;

export default function TrafficTracker() {
  useEffect(() => {
    if (recorded) return;
    recorded = true;

    const referrer = document.referrer ? new URL(document.referrer) : null;
    const navigation = performance.getEntriesByType("navigation")[0] as
      | PerformanceNavigationTiming
      | undefined;
    if (navigation?.type === "reload" || navigation?.type === "back_forward")
      return;
    if (referrer?.origin === window.location.origin) return;

    const params = new URLSearchParams(window.location.search);
    void fetch("/api/traffic", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        source: params.get("utm_source")?.slice(0, 100),
        referrer: referrer?.hostname.slice(0, 100),
      }),
      keepalive: true,
    }).catch(() => {});
  }, []);

  return null;
}
