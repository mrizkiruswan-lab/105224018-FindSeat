"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { ambilSesi } from "@/lib/dal";
import { boleh } from "@/lib/otorisasi";
import { buatItemMilik, hapusItemMilik } from "@/lib/layanan/item";
import { itemSchema } from "@/lib/validations/item";

const SkemaHapusItem = z.object({
  id: z.cuid(),
});

export type HasilAksiItem = {
  pesan?: string;
  berhasil?: boolean;
};

export async function buatItem(
  _hasilSebelumnya: HasilAksiItem,
  formData: FormData,
): Promise<HasilAksiItem> {
  const pengguna = await ambilSesi();

  if (!pengguna) {
    return { pesan: "Login diperlukan untuk membuat item." };
  }

  if (!boleh(pengguna.peran, "item:buat")) {
    return { pesan: "Anda tidak diizinkan membuat item." };
  }

  const hasilValidasi = itemSchema.safeParse({
    judul: formData.get("judul"),
    kategori: formData.get("kategori"),
  });

  if (!hasilValidasi.success) {
    return { pesan: "Data item tidak valid." };
  }

  await buatItemMilik(pengguna, hasilValidasi.data);
  revalidatePath("/dasbor");

  return { berhasil: true, pesan: "Item berhasil dibuat." };
}

export async function hapusItem(
  _hasilSebelumnya: HasilAksiItem,
  formData: FormData,
): Promise<HasilAksiItem> {
  const pengguna = await ambilSesi();

  if (!pengguna) {
    return { pesan: "Login diperlukan untuk menghapus item." };
  }

  const hasilValidasi = SkemaHapusItem.safeParse({
    id: formData.get("id"),
  });

  if (!hasilValidasi.success) {
    return { pesan: "ID item tidak valid." };
  }

  const hasilHapus = await hapusItemMilik(pengguna, hasilValidasi.data.id);

  if (hasilHapus.count === 0) {
    return { pesan: "Item tidak ditemukan." };
  }

  revalidatePath("/dasbor");

  return { berhasil: true, pesan: "Item berhasil dihapus." };
}
