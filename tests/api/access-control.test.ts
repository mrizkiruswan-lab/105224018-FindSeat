import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  ambilSesi: vi.fn(),
  hapusItemMilik: vi.fn(),
  findMany: vi.fn(),
}));

vi.mock("@/lib/dal", () => ({
  ambilSesi: mocks.ambilSesi,
}));
vi.mock("@/lib/layanan/item", () => ({
  hapusItemMilik: mocks.hapusItemMilik,
}));
vi.mock("@/lib/prisma", () => ({
  prisma: { user: { findMany: mocks.findMany } },
}));
vi.mock("server-only", () => ({}));

const { DELETE } = await import("@/app/api/v1/items/[id]/route");
const { GET } = await import("@/app/api/v1/pengguna/route");

beforeEach(() => {
  vi.clearAllMocks();
});

describe("DELETE /api/v1/items/[id]", () => {
  it("mengembalikan 401 tanpa sesi", async () => {
    mocks.ambilSesi.mockResolvedValue(null);

    const response = await DELETE(
      new Request("http://localhost/api/v1/items/citemid000000000000000001", {
        method: "DELETE",
      }),
      { params: Promise.resolve({ id: "citemid000000000000000001" }) },
    );

    expect(response.status).toBe(401);
    expect(mocks.hapusItemMilik).not.toHaveBeenCalled();
  });

  it("menolak ID yang bukan CUID dengan 400", async () => {
    mocks.ambilSesi.mockResolvedValue({ id: "user-1", peran: "PENGGUNA" });

    const response = await DELETE(
      new Request("http://localhost/api/v1/items/invalid", {
        method: "DELETE",
      }),
      { params: Promise.resolve({ id: "invalid" }) },
    );

    expect(response.status).toBe(400);
    expect(mocks.hapusItemMilik).not.toHaveBeenCalled();
  });

  it("mengembalikan 404 jika item tidak dimiliki atau tidak ada", async () => {
    mocks.ambilSesi.mockResolvedValue({ id: "user-1", peran: "PENGGUNA" });
    mocks.hapusItemMilik.mockResolvedValue({ count: 0 });

    const id = "citemid000000000000000001";
    const response = await DELETE(
      new Request(`http://localhost/api/v1/items/${id}`, { method: "DELETE" }),
      { params: Promise.resolve({ id }) },
    );

    expect(response.status).toBe(404);
    expect(mocks.hapusItemMilik).toHaveBeenCalledWith(
      { id: "user-1", peran: "PENGGUNA" },
      id,
    );
  });

  it("mengembalikan 204 saat item berhasil dihapus", async () => {
    mocks.ambilSesi.mockResolvedValue({ id: "user-1", peran: "PENGGUNA" });
    mocks.hapusItemMilik.mockResolvedValue({ count: 1 });

    const id = "citemid000000000000000001";
    const response = await DELETE(
      new Request(`http://localhost/api/v1/items/${id}`, { method: "DELETE" }),
      { params: Promise.resolve({ id }) },
    );

    expect(response.status).toBe(204);
  });
});

describe("GET /api/v1/pengguna", () => {
  it("mengembalikan 401 tanpa sesi", async () => {
    mocks.ambilSesi.mockResolvedValue(null);

    const response = await GET(new Request("http://localhost/api/v1/pengguna"));

    expect(response.status).toBe(401);
    expect(mocks.findMany).not.toHaveBeenCalled();
  });

  it("mengembalikan 403 bagi pengguna biasa", async () => {
    mocks.ambilSesi.mockResolvedValue({ id: "user-1", peran: "PENGGUNA" });

    const response = await GET(new Request("http://localhost/api/v1/pengguna"));

    expect(response.status).toBe(403);
    expect(mocks.findMany).not.toHaveBeenCalled();
  });

  it("mengembalikan DTO minimal hanya untuk admin", async () => {
    mocks.ambilSesi.mockResolvedValue({ id: "admin-1", peran: "ADMIN" });
    mocks.findMany.mockResolvedValue([
      { id: "user-1", name: "Uji", email: "uji@contoh.test", role: "PENGGUNA" },
    ]);

    const response = await GET(new Request("http://localhost/api/v1/pengguna"));

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual([
      { id: "user-1", name: "Uji", email: "uji@contoh.test", role: "PENGGUNA" },
    ]);
    expect(mocks.findMany).toHaveBeenCalledWith({
      select: { id: true, name: true, email: true, role: true },
    });
  });
});
