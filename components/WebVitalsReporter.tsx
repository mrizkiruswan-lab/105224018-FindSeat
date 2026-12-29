"use client";

import { useReportWebVitals } from "next/web-vitals";

const TRACKED_METRICS = new Set(["TTFB", "FCP", "LCP", "CLS", "INP"]);

type ReportWebVitalsCallback = Parameters<typeof useReportWebVitals>[0];
type WebVitalMetric = Parameters<ReportWebVitalsCallback>[0];

function sendVital(metric: WebVitalMetric) {
  if (!TRACKED_METRICS.has(metric.name)) {
    return;
  }

  const payload = JSON.stringify({
    name: metric.name,
    value: metric.value,
    rating: metric.rating,
    id: metric.id,
    pathname: window.location.pathname,
    delta: metric.delta,
    navigationType: metric.navigationType,
  });

  const url = "/api/v1/vitals";

  if (typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
    const blob = new Blob([payload], { type: "application/json" });
    if (navigator.sendBeacon(url, blob)) {
      return;
    }
  }

  void fetch(url, {
    method: "POST",
    body: payload,
    headers: { "Content-Type": "application/json" },
    keepalive: true,
  }).catch(() => {
    // Abaikan kegagalan pengiriman telemetri agar tidak mengganggu UX.
  });
}

export default function WebVitalsReporter() {
  useReportWebVitals(sendVital);
  return null;
}
