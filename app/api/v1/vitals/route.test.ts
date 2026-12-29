import { beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "./route";

describe("POST /api/v1/vitals", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("menerima payload Web Vitals valid dan mencatat JSON terstruktur tanpa PII", async () => {
    const infoSpy = vi.spyOn(console, "info").mockImplementation(() => {});

    const response = await POST(
      new Request("http://127.0.0.1:3000/api/v1/vitals", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "User-Agent": "TestBrowser/1.0",
          Cookie: "session=rahasia",
        },
        body: JSON.stringify({
          name: "LCP",
          value: 760.123,
          rating: "good",
          id: "v5-123456",
          pathname: "/tempat",
          delta: 760.123,
          navigationType: "navigate",
        }),
      }),
    );

    expect(response.status).toBe(204);
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(infoSpy).toHaveBeenCalledTimes(1);

    const logged = JSON.parse(String(infoSpy.mock.calls[0]?.[0]));
    expect(logged).toMatchObject({
      event: "web_vital",
      name: "LCP",
      value: 760.12,
      rating: "good",
      id: "v5-123456",
      pathname: "/tempat",
      delta: 760.12,
      navigationType: "navigate",
    });
    expect(JSON.stringify(logged)).not.toContain("rahasia");
    expect(JSON.stringify(logged)).not.toContain("TestBrowser");
  });

  it.each([
    ["nama metrik tidak dikenal", { name: "UNKNOWN", value: 100, rating: "good", id: "1", pathname: "/" }],
    ["nilai negatif", { name: "TTFB", value: -5, rating: "good", id: "1", pathname: "/" }],
    ["rating tidak valid", { name: "CLS", value: 0.05, rating: "ok", id: "1", pathname: "/" }],
    ["id kosong", { name: "INP", value: 80, rating: "good", id: "", pathname: "/" }],
    ["pathname mengandung query string", { name: "FCP", value: 500, rating: "good", id: "1", pathname: "/tempat?token=abc" }],
  ])("menolak payload tidak valid: %s", async (_, payload) => {
    const response = await POST(
      new Request("http://127.0.0.1:3000/api/v1/vitals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      }),
    );

    expect(response.status).toBe(400);
  });

  it("menolak JSON tidak valid", async () => {
    const response = await POST(
      new Request("http://127.0.0.1:3000/api/v1/vitals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: "{rusak",
      }),
    );

    expect(response.status).toBe(400);
  });
});
