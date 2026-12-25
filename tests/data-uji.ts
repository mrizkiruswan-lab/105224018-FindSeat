import { randomUUID } from "node:crypto";
import { prisma } from "@/lib/prisma";

export const A = {
  name: "Pengguna A Uji",
  email: "checkpoint5-a@contoh.test",
  role: "PENGGUNA" as const,
};

export const B = {
  name: "Pengguna B Uji",
  email: "checkpoint5-b@contoh.test",
  role: "PENGGUNA" as const,
};

export const ADMIN = {
  name: "Admin Uji",
  email: "checkpoint5-admin@contoh.test",
  role: "ADMIN" as const,
};

const emailUji = [A.email, B.email, ADMIN.email];

function pastikanDatabaseUji() {
  const databaseUrl = process.env.DATABASE_URL;

  if (!databaseUrl) {
    throw new Error("DATABASE_URL tidak tersedia untuk pengujian.");
  }

  const databaseName = decodeURIComponent(
    new URL(databaseUrl).pathname.replace(/^\/+/, ""),
  );

  if (!databaseName.includes("_uji")) {
    throw new Error("Fixture akses hanya boleh memakai database bernama *_uji.");
  }
}

export async function bersihkanDataUji() {
  pastikanDatabaseUji();
  await prisma.user.deleteMany({
    where: { email: { in: emailUji } },
  });
}

export async function buatDataUji() {
  pastikanDatabaseUji();
  await bersihkanDataUji();

  const [userA, userB, admin] = await Promise.all([
    prisma.user.create({
      data: { id: randomUUID(), ...A },
      select: { id: true },
    }),
    prisma.user.create({
      data: { id: randomUUID(), ...B },
      select: { id: true },
    }),
    prisma.user.create({
      data: { id: randomUUID(), ...ADMIN },
      select: { id: true },
    }),
  ]);

  const itemA = await prisma.item.create({
    data: { pemilikId: userA.id },
  });

  return {
    A: { id: userA.id, peran: A.role },
    B: { id: userB.id, peran: B.role },
    ADMIN: { id: admin.id, peran: ADMIN.role },
    itemA,
  };
}
