import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  auth: vi.fn(),
  redirect: vi.fn((url: string) => {
    throw new Error(`REDIRECT:${url}`);
  }),
}));

vi.mock("server-only", () => ({}));
vi.mock("@/auth", () => ({ auth: mocks.auth }));
vi.mock("next/navigation", () => ({ redirect: mocks.redirect }));

const { requireAuth, requireAdmin } = await import("@/lib/auth/authorization");

beforeEach(() => {
  vi.clearAllMocks();
});

describe("guard autentikasi dan admin", () => {
  it("requireAuth mengalihkan ke /masuk saat tidak ada sesi", async () => {
    mocks.auth.mockResolvedValue(null);
    await expect(requireAuth()).rejects.toThrow("REDIRECT:/masuk");
  });

  it("requireAuth mengembalikan user saat sesi valid", async () => {
    mocks.auth.mockResolvedValue({ user: { id: "u-1", role: "PENGGUNA" } });
    expect(await requireAuth()).toEqual({ id: "u-1", role: "PENGGUNA" });
  });

  it("requireAdmin mengalihkan PENGGUNA ke /tempat", async () => {
    mocks.auth.mockResolvedValue({ user: { id: "u-1", role: "PENGGUNA" } });
    await expect(requireAdmin()).rejects.toThrow("REDIRECT:/tempat");
  });

  it("requireAdmin mengizinkan ADMIN", async () => {
    mocks.auth.mockResolvedValue({ user: { id: "a-1", role: "ADMIN" } });
    expect(await requireAdmin()).toEqual({ id: "a-1", role: "ADMIN" });
  });
});
