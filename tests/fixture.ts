import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import type { ItemInput } from "@/lib/validations/item";

const akun = {
  pengguna1: {
    name: "Pengguna Satu Uji",
    email: "dal-pengguna1@uji.local",
    role: "PENGGUNA" as const,
  },
  pengguna2: {
    name: "Pengguna Dua Uji",
    email: "dal-pengguna2@uji.local",
    role: "PENGGUNA" as const,
  },
  admin: {
    name: "Admin Uji",
    email: "dal-admin@uji.local",
    role: "ADMIN" as const,
  },
};

type KunciAkun = keyof typeof akun;

function pastikanDatabaseUji() {
  const databaseUrl = process.env.DATABASE_URL;

  if (!databaseUrl) {
    throw new Error("DATABASE_URL tidak tersedia untuk pengujian.");
  }

  const databaseName = decodeURIComponent(
    new URL(databaseUrl).pathname.replace(/^\/+/, ""),
  );

  if (!databaseName.includes("_uji")) {
    throw new Error("Fixture hanya boleh memakai database bernama *_uji.");
  }
}

function ambilSandiUji() {
  const password = process.env.SANDI_UJI;

  if (!password || password.length < 8 || password.length > 128) {
    throw new Error("SANDI_UJI harus diatur dengan 8-128 karakter.");
  }

  return password;
}

export async function bersihkanDb() {
  pastikanDatabaseUji();
  await prisma.user.deleteMany({
    where: { email: { in: Object.values(akun).map((user) => user.email) } },
  });
}

export async function buatAkunUji(kunci: KunciAkun) {
  pastikanDatabaseUji();
  const data = akun[kunci];

  await auth.api.signUpEmail({
    body: {
      name: data.name,
      email: data.email,
      password: ambilSandiUji(),
    },
    headers: new Headers({
      origin: process.env.BETTER_AUTH_URL ?? "http://127.0.0.1:3100",
    }),
  });

  const user = await prisma.user.update({
    where: { email: data.email },
    data: { role: data.role },
    select: { id: true, name: true, email: true, role: true },
  });

  return { id: user.id, peran: data.role };
}

export async function buatItemUji(
  pemilikId: string,
  data: ItemInput & { id?: string },
) {
  pastikanDatabaseUji();
  return prisma.item.create({
    data: {
      ...data,
      pemilikId,
    },
  });
}
