import { describe, expect, it } from "vitest";
import { boleh, cakupanItem, type Izin, type Peran } from "@/lib/otorisasi";

const matriksAkses: Array<{
  peran: Peran;
  izin: Izin;
  hasil: boolean;
}> = [
  { peran: "PENGGUNA", izin: "item:buat", hasil: true },
  { peran: "PENGGUNA", izin: "item:kelola-semua", hasil: false },
  { peran: "PENGGUNA", izin: "pengguna:lihat", hasil: false },
  { peran: "PENGGUNA", izin: "pengguna:ubah-peran", hasil: false },
  { peran: "ADMIN", izin: "item:buat", hasil: true },
  { peran: "ADMIN", izin: "item:kelola-semua", hasil: true },
  { peran: "ADMIN", izin: "pengguna:lihat", hasil: true },
  { peran: "ADMIN", izin: "pengguna:ubah-peran", hasil: true },
];

describe("matriks otorisasi", () => {
  it.each(matriksAkses)(
    "$peran dengan izin $izin menghasilkan $hasil",
    ({ peran, izin, hasil }) => {
      expect(boleh(peran, izin)).toBe(hasil);
    },
  );

  it("membatasi cakupan Item pengguna ke pemiliknya", () => {
    expect(cakupanItem({ id: "pengguna-1", peran: "PENGGUNA" })).toEqual({
      pemilikId: "pengguna-1",
    });
  });

  it("memberi ADMIN cakupan Item global", () => {
    expect(cakupanItem({ id: "admin-1", peran: "ADMIN" })).toEqual({});
  });
});
