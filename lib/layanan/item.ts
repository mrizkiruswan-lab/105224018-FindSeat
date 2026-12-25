import "server-only";

import { prisma } from "@/lib/prisma";
import { boleh, cakupanItem, type Pengguna } from "@/lib/otorisasi";
import type { ItemInput } from "@/lib/validations/item";

export async function daftarItemMilik(pengguna: Pengguna) {
  return prisma.item.findMany({
    where: cakupanItem(pengguna),
  });
}

export async function ambilItemMilik(pengguna: Pengguna, id: string) {
  return prisma.item.findFirst({
    where: {
      id,
      ...cakupanItem(pengguna),
    },
    select: {
      id: true,
      judul: true,
      kategori: true,
      tersedia: true,
    },
  });
}

export async function hapusItemMilik(pengguna: Pengguna, id: string) {
  return prisma.item.deleteMany({
    where: {
      id,
      ...cakupanItem(pengguna),
    },
  });
}

export async function buatItemMilik(
  pengguna: Pengguna,
  data: ItemInput,
) {
  if (!boleh(pengguna.peran, "item:buat")) {
    throw new Error("Pengguna tidak diizinkan membuat item.");
  }

  return prisma.item.create({
    data: {
      ...data,
      pemilikId: pengguna.id,
    },
  });
}
