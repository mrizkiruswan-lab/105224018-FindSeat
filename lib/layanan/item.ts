import "server-only";

import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { boleh, cakupanItem, type Pengguna } from "@/lib/otorisasi";

export async function daftarItemMilik(pengguna: Pengguna) {
  return prisma.item.findMany({
    where: cakupanItem(pengguna),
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
  data: Omit<Prisma.ItemUncheckedCreateInput, "pemilikId">,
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
