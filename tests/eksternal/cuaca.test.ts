import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

let ambilCuaca: typeof import("@/lib/eksternal/cuaca").ambilCuaca;

beforeAll(async () => {
  ({ ambilCuaca } = await import("@/lib/eksternal/cuaca"));
});

function stubFetch(fn: typeof fetch) {
  const fetchMock = vi.fn(fn);
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("ambilCuaca", () => {
  it("memetakan respons valid dan membangun parameter current", async () => {
    const fetchMock = stubFetch(async () =>
      Response.json({
        current: {
          time: "2026-10-16T15:30",
          temperature_2m: 31.2,
        },
      }),
    );

    await expect(ambilCuaca()).resolves.toEqual({
      suhuC: 31.2,
      waktu: "2026-10-16T15:30",
    });

    const call = fetchMock.mock.calls[0];
    expect(call).toBeDefined();
    expect(new URL(String(call?.[0])).searchParams.get("current")).toBe(
      "temperature_2m",
    );
  });

  it("mengembalikan null saat layanan merespons 503", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    stubFetch(async () => new Response(null, { status: 503 }));

    await expect(ambilCuaca()).resolves.toBeNull();
  });

  it("mengembalikan null saat format respons berubah", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    stubFetch(async () =>
      Response.json({ current: { temp: "panas" } }),
    );

    await expect(ambilCuaca()).resolves.toBeNull();
  });

  it("mengembalikan null saat fetch melempar TimeoutError", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    stubFetch(async () => {
      throw new DOMException("habis", "TimeoutError");
    });

    await expect(ambilCuaca()).resolves.toBeNull();
  });
});
