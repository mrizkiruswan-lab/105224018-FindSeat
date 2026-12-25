import { describe, expect, it } from "vitest";
import { itemSchema } from "@/lib/validations/item";

const kasusValidasi = [
  {
    nama: "data item valid diterima",
    data: { judul: "Buku catatan", kategori: "Alat Tulis" },
    valid: true,
  },
  {
    nama: "judul tepat tiga karakter diterima",
    data: { judul: "Rak", kategori: "Perlengkapan" },
    valid: true,
  },
  {
    nama: "judul dua karakter ditolak",
    data: { judul: "AB", kategori: "Perlengkapan" },
    valid: false,
  },
  {
    nama: "judul hanya spasi ditolak setelah trim",
    data: { judul: "   ", kategori: "Elektronik" },
    valid: false,
  },
  {
    nama: "kategori di luar pilihan ditolak",
    data: { judul: "Mouse", kategori: "Mebel" },
    valid: false,
  },
  {
    nama: "field pemilikId tambahan ditolak",
    data: {
      judul: "Buku",
      kategori: "Alat Tulis",
      pemilikId: "pemilik-penyerang",
    },
    valid: false,
  },
] as const;

describe("skema Item", () => {
  it.each(kasusValidasi)("$nama", ({ data, valid }) => {
    expect(itemSchema.safeParse(data).success).toBe(valid);
  });

  it("membersihkan spasi judul saat mem-parsing data valid", () => {
    expect(
      itemSchema.parse({ judul: "  Rak buku  ", kategori: "Alat Tulis" }),
    ).toEqual({ judul: "Rak buku", kategori: "Alat Tulis" });
  });
});
