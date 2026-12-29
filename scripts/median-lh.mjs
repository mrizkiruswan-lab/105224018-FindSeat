import { readFileSync } from "node:fs";
import { resolve } from "node:path";

function median(values) {
  if (values.length === 0) {
    return null;
  }

  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);

  if (sorted.length % 2 === 1) {
    return sorted[middle];
  }

  return (sorted[middle - 1] + sorted[middle]) / 2;
}

function formatNumber(value, decimals = 0, suffix = "") {
  if (value === null || Number.isNaN(value)) {
    return "N/A";
  }

  return `${value.toFixed(decimals)}${suffix}`;
}

function main() {
  const args = process.argv.slice(2);

  if (args.length === 0) {
    console.error(
      "Penggunaan: node scripts/median-lh.mjs <file1.json> <file2.json> ...",
    );
    process.exit(1);
  }

  const reports = args.map((filePath) => {
    const absolutePath = resolve(filePath);
    const content = readFileSync(absolutePath, "utf8");
    const json = JSON.parse(content);

    return {
      filePath,
      lighthouseVersion: json.lighthouseVersion ?? "unknown",
      finalDisplayedUrl: json.finalDisplayedUrl ?? json.requestedUrl ?? "unknown",
      fetchTime: json.fetchTime ?? "unknown",
      performanceScore:
        typeof json.categories?.performance?.score === "number"
          ? json.categories.performance.score * 100
          : null,
      lcpMs: json.audits?.["largest-contentful-paint"]?.numericValue ?? null,
      tbtMs: json.audits?.["total-blocking-time"]?.numericValue ?? null,
      cls: json.audits?.["cumulative-layout-shift"]?.numericValue ?? null,
      fcpMs: json.audits?.["first-contentful-paint"]?.numericValue ?? null,
      ttfbMs: json.audits?.["server-response-time"]?.numericValue ?? null,
      totalByteWeightBytes:
        json.audits?.["total-byte-weight"]?.numericValue ?? null,
      jsTransferBytes:
        Array.isArray(json.audits?.["resource-summary"]?.details?.items)
          ? (json.audits["resource-summary"].details.items.find(
              (item) => item.resourceType === "script",
            )?.transferSize ?? null)
          : null,
    };
  });

  const scores = reports
    .map((report) => report.performanceScore)
    .filter((value) => value !== null);
  const lcps = reports
    .map((report) => report.lcpMs)
    .filter((value) => value !== null);
  const tbts = reports
    .map((report) => report.tbtMs)
    .filter((value) => value !== null);
  const clss = reports
    .map((report) => report.cls)
    .filter((value) => value !== null);
  const fcps = reports
    .map((report) => report.fcpMs)
    .filter((value) => value !== null);
  const ttfbs = reports
    .map((report) => report.ttfbMs)
    .filter((value) => value !== null);
  const jsBytes = reports
    .map((report) => report.jsTransferBytes)
    .filter((value) => value !== null);
  const totalBytes = reports
    .map((report) => report.totalByteWeightBytes)
    .filter((value) => value !== null);

  const uniqueVersions = [
    ...new Set(reports.map((report) => report.lighthouseVersion)),
  ];
  const uniqueUrls = [
    ...new Set(reports.map((report) => report.finalDisplayedUrl)),
  ];

  console.log("=== Ringkasan Median Lighthouse ===");
  console.log(`Jumlah pengulangan : ${reports.length}`);
  console.log(`Versi Lighthouse   : ${uniqueVersions.join(", ")}`);
  console.log(`URL                : ${uniqueUrls.join(", ")}`);
  console.log("");
  console.log(`Performance Score  : ${formatNumber(median(scores), 1)}`);
  console.log(`LCP                : ${formatNumber(median(lcps), 0, " ms")}`);
  console.log(`TBT                : ${formatNumber(median(tbts), 0, " ms")}`);
  console.log(`CLS                : ${formatNumber(median(clss), 4)}`);
  console.log(`FCP                : ${formatNumber(median(fcps), 0, " ms")}`);
  console.log(`TTFB               : ${formatNumber(median(ttfbs), 0, " ms")}`);
  console.log(
    `JS Transfer Size   : ${
      jsBytes.length > 0
        ? `${(median(jsBytes) / 1024).toFixed(2)} KiB`
        : "N/A"
    }`,
  );
  console.log(
    `Total Byte Weight  : ${
      totalBytes.length > 0
        ? `${(median(totalBytes) / 1024).toFixed(2)} KiB`
        : "N/A"
    }`,
  );

  if (reports.length !== 5) {
    console.log("");
    console.warn(
      `Catatan: Modul 14 menyarankan 5 pengulangan (diterima ${reports.length}).`,
    );
  }
}

main();
