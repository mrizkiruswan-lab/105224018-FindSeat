import { beforeEach, describe, expect, it, vi } from "vitest";

const { ambilCuacaMock } = vi.hoisted(() => ({
  ambilCuacaMock: vi.fn(),
}));

vi.mock("@/lib/eksternal/cuaca", () => ({
  ambilCuaca: ambilCuacaMock,
}));

const { GET } = await import("@/app/api/v1/cuaca/route");

beforeEach(() => {
  vi.resetAllMocks();
});

describe("GET /api/v1/cuaca", () => {
  it("mengembalikan data cuaca dan Cache-Control no-store", async () => {
    const cuaca = { suhuC: 31.2, waktu: "2026-10-16T15:30" };
    ambilCuacaMock.mockResolvedValue(cuaca);

    const response = await GET(
      new Request("http://localhost:3000/api/v1/cuaca"),
    );

    expect(response.status).toBe(200);
    expect(response.headers.get("Cache-Control")).toBe("no-store");
    expect(await response.json()).toEqual(cuaca);
  });

  it("mengembalikan Problem Details 503 saat layanan cuaca gagal", async () => {
    ambilCuacaMock.mockResolvedValue(null);

    const response = await GET(
      new Request("http://localhost:3000/api/v1/cuaca"),
    );
    const body = await response.json();

    expect(response.status).toBe(503);
    expect(response.headers.get("content-type")).toContain(
      "application/problem+json",
    );
    expect(body.status).toBe(503);
  });
});
