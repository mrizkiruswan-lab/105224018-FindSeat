import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  item: {
    findMany: vi.fn(),
    findFirst: vi.fn(),
    deleteMany: vi.fn(),
    create: vi.fn(),
  },
}));

vi.mock("server-only", () => ({}));
vi.mock("@/lib/prisma", () => ({
  prisma: { item: mocks.item },
}));

const {
  ambilItemMilik,
  buatItemMilik,
  daftarItemMilik,
  hapusItemMilik,
} = await import("../lib/layanan/item");

beforeEach(() => {
  vi.clearAllMocks();
});

describe("layanan Item berdasarkan cakupan pemilik", () => {
  it("membatasi daftar item pengguna ke pemiliknya", async () => {
    const pengguna = { id: "pengguna-1", peran: "PENGGUNA" as const };

    await daftarItemMilik(pengguna);

    expect(mocks.item.findMany).toHaveBeenCalledWith({
      where: { pemilikId: "pengguna-1" },
    });
  });

  it("menghapus item hanya jika id dan cakupan pemilik cocok", async () => {
    const pengguna = { id: "pengguna-1", peran: "PENGGUNA" as const };

    await hapusItemMilik(pengguna, "item-1");

    expect(mocks.item.deleteMany).toHaveBeenCalledWith({
      where: { id: "item-1", pemilikId: "pengguna-1" },
    });
  });

  it("mengambil item hanya jika id dan cakupan pemilik cocok", async () => {
    const pengguna = { id: "pengguna-1", peran: "PENGGUNA" as const };

    await ambilItemMilik(pengguna, "item-1");

    expect(mocks.item.findFirst).toHaveBeenCalledWith({
      where: { id: "item-1", pemilikId: "pengguna-1" },
      select: { id: true, judul: true, kategori: true, tersedia: true },
    });
  });

  it("mengisi pemilik dari identitas sesi saat membuat item", async () => {
    const pengguna = { id: "pengguna-1", peran: "PENGGUNA" as const };

    await buatItemMilik(pengguna, {
      judul: "Rak buku",
      kategori: "Perlengkapan",
    });

    expect(mocks.item.create).toHaveBeenCalledWith({
      data: {
        judul: "Rak buku",
        kategori: "Perlengkapan",
        pemilikId: "pengguna-1",
      },
    });
  });
});
