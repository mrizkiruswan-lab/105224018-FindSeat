import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { daftarItemMilik, ambilItemMilik, hapusItemMilik } from "@/lib/layanan/item";
import {
  bersihkanDb,
  buatAkunUji,
  buatItemUji,
} from "@/tests/fixture";

let pengguna1: Awaited<ReturnType<typeof buatAkunUji>>;
let pengguna2: Awaited<ReturnType<typeof buatAkunUji>>;
let itemPengguna1: Awaited<ReturnType<typeof buatItemUji>>;
let itemPengguna2: Awaited<ReturnType<typeof buatItemUji>>;

beforeEach(async () => {
  await bersihkanDb();
  pengguna1 = await buatAkunUji("pengguna1");
  pengguna2 = await buatAkunUji("pengguna2");
  itemPengguna1 = await buatItemUji(pengguna1.id, {
    judul: "Buku pengguna satu",
    kategori: "Alat Tulis",
  });
  itemPengguna2 = await buatItemUji(pengguna2.id, {
    judul: "Laptop pengguna dua",
    kategori: "Elektronik",
  });
});

afterEach(async () => {
  await bersihkanDb();
});

describe("DAL Item berdasarkan pemilik", () => {
  it("hanya mendaftarkan Item milik pemanggil", async () => {
    const items = await daftarItemMilik(pengguna1);

    expect(items.map((item) => item.id)).toEqual([itemPengguna1.id]);
  });

  it("mengembalikan null saat mengambil Item milik pengguna lain", async () => {
    expect(
      await ambilItemMilik(pengguna1, itemPengguna2.id),
    ).toBeNull();
  });

  it("tidak menghapus Item milik pengguna lain", async () => {
    const result = await hapusItemMilik(pengguna1, itemPengguna2.id);

    expect(result.count).toBe(0);
    expect(
      (await ambilItemMilik(pengguna2, itemPengguna2.id))?.id,
    ).toBe(itemPengguna2.id);
  });
});
