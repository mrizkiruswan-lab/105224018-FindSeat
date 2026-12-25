import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  ambilSesi: vi.fn(),
  updateMany: vi.fn(),
  catatKejadian: vi.fn(),
}));

vi.mock("server-only", () => ({}));
vi.mock("@/lib/dal", () => ({ ambilSesi: mocks.ambilSesi }));
vi.mock("@/lib/prisma", () => ({
  prisma: { item: { updateMany: mocks.updateMany } },
}));
vi.mock("@/lib/log-keamanan", () => ({
  catatKejadian: mocks.catatKejadian,
}));

const { PATCH } = await import("@/app/api/v1/items/[id]/route");

const idAni = "c123456789012345678901234";

function ubahItem(id: string, body: unknown = { tersedia: false }) {
  return PATCH(
    new Request(`http://localhost/api/v1/items/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }),
    { params: Promise.resolve({ id }) },
  );
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe("PATCH /api/v1/items/[id]", () => {
  it("menghasilkan 401 tanpa sesi", async () => {
    mocks.ambilSesi.mockResolvedValue(null);

    expect((await ubahItem(idAni)).status).toBe(401);
    expect(mocks.updateMany).not.toHaveBeenCalled();
  });

  it("menghasilkan 422 untuk id atau body tidak valid", async () => {
    mocks.ambilSesi.mockResolvedValue({ id: "u-budi", peran: "PENGGUNA" });

    expect((await ubahItem("bukan-cuid")).status).toBe(422);
    expect((await ubahItem(idAni, { tersedia: false, judul: "tak diizinkan" })).status)
      .toBe(422);
    expect(mocks.updateMany).not.toHaveBeenCalled();
  });

  it("mengembalikan 404 dan membatasi update ke item milik Budi", async () => {
    mocks.ambilSesi.mockResolvedValue({ id: "u-budi", peran: "PENGGUNA" });
    mocks.updateMany.mockResolvedValue({ count: 0 });

    expect((await ubahItem(idAni)).status).toBe(404);
    expect(mocks.updateMany).toHaveBeenCalledWith({
      where: { id: idAni, pemilikId: "u-budi" },
      data: { tersedia: false },
    });
    expect(mocks.catatKejadian).toHaveBeenCalledWith("akses_ditolak", {
      userId: "u-budi",
      itemId: idAni,
      rute: "PATCH /api/v1/items/[id]",
    });
  });

  it("mengizinkan ADMIN memperbarui item tanpa filter pemilik", async () => {
    mocks.ambilSesi.mockResolvedValue({ id: "u-admin", peran: "ADMIN" });
    mocks.updateMany.mockResolvedValue({ count: 1 });

    const response = await ubahItem(idAni);

    expect(response.status).toBe(200);
    expect(mocks.updateMany).toHaveBeenCalledWith({
      where: { id: idAni },
      data: { tersedia: false },
    });
  });
});
