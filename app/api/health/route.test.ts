import { beforeEach, describe, expect, it, vi } from "vitest";

const queryRawMock = vi.fn();

vi.mock("@/lib/prisma", () => ({
  prisma: {
    $queryRaw: (...args: unknown[]) => queryRawMock(...args),
  },
}));

const { GET } = await import("./route");

describe("GET /api/health", () => {
  beforeEach(() => {
    queryRawMock.mockReset();
  });

  it("mengembalikan 200 dan status ok saat database terhubung", async () => {
    queryRawMock.mockResolvedValueOnce([{ "?column?": 1 }]);

    const response = await GET();
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(response.headers.get("Cache-Control")).toBe("no-store");
    expect(body).toEqual({
      status: "ok",
      database: "connected",
    });
    expect(queryRawMock).toHaveBeenCalledTimes(1);
  });

  it("mengembalikan 503 tanpa membocorkan detail error saat database gagal", async () => {
    queryRawMock.mockRejectedValueOnce(
      new Error("connect ECONNREFUSED postgresql://secret:pass@db:5432/findseat"),
    );

    const response = await GET();
    const text = await response.text();
    const body = JSON.parse(text);

    expect(response.status).toBe(503);
    expect(response.headers.get("Cache-Control")).toBe("no-store");
    expect(body).toEqual({
      status: "error",
      database: "unavailable",
    });
    expect(text).not.toContain("postgresql://");
    expect(text).not.toContain("secret");
    expect(text).not.toContain("ECONNREFUSED");
  });
});
