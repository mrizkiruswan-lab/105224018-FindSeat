import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  ambilSesi: vi.fn(),
  buatItemMilik: vi.fn(),
  hapusItemMilik: vi.fn(),
  revalidatePath: vi.fn(),
}));

vi.mock("@/lib/dal", () => ({ ambilSesi: mocks.ambilSesi }));
vi.mock("@/lib/layanan/item", () => ({
  buatItemMilik: mocks.buatItemMilik,
  hapusItemMilik: mocks.hapusItemMilik,
}));
vi.mock("next/cache", () => ({ revalidatePath: mocks.revalidatePath }));

const { buatItem } = await import("@/app/dasbor/actions");

beforeEach(() => {
  vi.clearAllMocks();
});

describe("Server Action buatItem", () => {
  it("menolak tanpa sesi dan tidak memanggil DAL", async () => {
    mocks.ambilSesi.mockResolvedValue(null);

    const formData = new FormData();
    formData.set("judul", "Rak buku");
    formData.set("kategori", "Perlengkapan");

    expect(await buatItem({}, formData)).toEqual({
      pesan: "Login diperlukan untuk membuat item.",
    });
    expect(mocks.buatItemMilik).not.toHaveBeenCalled();
  });

  it("mengambil pemilik dari sesi meski formulir mengirim pemilikId lain", async () => {
    const sesi = { id: "pemilik-dari-sesi", peran: "PENGGUNA" as const };
    mocks.ambilSesi.mockResolvedValue(sesi);
    mocks.buatItemMilik.mockResolvedValue({ id: "item-uji" });

    const formData = new FormData();
    formData.set("judul", "Rak buku");
    formData.set("kategori", "Perlengkapan");
    formData.set("pemilikId", "pemilik-dari-form");

    expect(await buatItem({}, formData)).toEqual({
      berhasil: true,
      pesan: "Item berhasil dibuat.",
    });
    expect(mocks.buatItemMilik).toHaveBeenCalledWith(sesi, {
      judul: "Rak buku",
      kategori: "Perlengkapan",
    });
    expect(mocks.revalidatePath).toHaveBeenCalledWith("/dasbor");
  });
});
