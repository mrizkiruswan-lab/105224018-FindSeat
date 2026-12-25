import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  getSession: vi.fn(),
  headers: vi.fn(),
  redirect: vi.fn((url: string) => {
    throw new Error(`REDIRECT:${url}`);
  }),
}));

vi.mock("server-only", () => ({}));
vi.mock("@/lib/auth", () => ({
  auth: { api: { getSession: mocks.getSession } },
}));
vi.mock("next/headers", () => ({ headers: mocks.headers }));
vi.mock("next/navigation", () => ({ redirect: mocks.redirect }));

const { ambilSesi, sesiWajib } = await import("@/lib/dal");

beforeEach(() => {
  vi.clearAllMocks();
  mocks.headers.mockResolvedValue(new Headers());
});

describe("DAL sesi", () => {
  it("ambilSesi mengembalikan null saat sesi tidak ada", async () => {
    mocks.getSession.mockResolvedValue(null);
    expect(await ambilSesi()).toBeNull();
  });

  it("ambilSesi memetakan peran PENGGUNA dan ADMIN", async () => {
    mocks.getSession.mockResolvedValueOnce({
      user: { id: "u-1", role: "PENGGUNA" },
    });
    expect(await ambilSesi()).toEqual({ id: "u-1", peran: "PENGGUNA" });

    mocks.getSession.mockResolvedValueOnce({
      user: { id: "u-admin", role: "ADMIN" },
    });
    expect(await ambilSesi()).toEqual({ id: "u-admin", peran: "ADMIN" });
  });

  it("sesiWajib mengalihkan ke /masuk saat belum login", async () => {
    mocks.getSession.mockResolvedValue(null);
    await expect(sesiWajib()).rejects.toThrow("REDIRECT:/masuk");
  });

  it("sesiWajib mengembalikan pengguna saat sesi valid", async () => {
    mocks.getSession.mockResolvedValue({
      user: { id: "u-1", role: "PENGGUNA" },
    });
    expect(await sesiWajib()).toEqual({ id: "u-1", peran: "PENGGUNA" });
  });
});
