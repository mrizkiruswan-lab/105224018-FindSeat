import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { ambilSesi, revalidatePath } = vi.hoisted(() => ({
  ambilSesi: vi.fn(),
  revalidatePath: vi.fn(),
}));

vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ revalidatePath }));
vi.mock("@/lib/dal", () => ({ ambilSesi }));

const { prisma } = await import("@/lib/prisma");
const { bersihkanDataUji, buatDataUji } = await import("../data-uji");
const { hapusItem } = await import("@/app/dasbor/actions");

const skenario = [
  {
    nama: "tanpa sesi tidak menghapus item",
    aktor: null,
    pesan: "Login diperlukan untuk menghapus item.",
    sisa: 1,
  },
  {
    nama: "pengguna B tidak dapat menghapus item A",
    aktor: "B",
    pesan: "Item tidak ditemukan.",
    sisa: 1,
  },
  {
    nama: "pemilik A dapat menghapus itemnya",
    aktor: "A",
    pesan: "Item berhasil dihapus.",
    sisa: 0,
  },
] as const;

let dataUji: Awaited<ReturnType<typeof buatDataUji>>;

beforeEach(async () => {
  vi.clearAllMocks();
  dataUji = await buatDataUji();
});

afterEach(async () => {
  await bersihkanDataUji();
});

describe("Server Action hapusItem", () => {
  it.each(skenario)("$nama", async (kasus) => {
    const pengguna = kasus.aktor === null ? null : dataUji[kasus.aktor];
    ambilSesi.mockResolvedValue(pengguna);

    const formData = new FormData();
    formData.set("id", dataUji.itemA.id);

    const hasil = await hapusItem({}, formData);
    const sisaBaris = await prisma.item.count({
      where: { id: dataUji.itemA.id },
    });

    expect(hasil.pesan).toBe(kasus.pesan);
    expect(sisaBaris).toBe(kasus.sisa);

    if (kasus.aktor === "A") {
      expect(revalidatePath).toHaveBeenCalledWith("/dasbor");
    } else {
      expect(revalidatePath).not.toHaveBeenCalled();
    }
  });
});
