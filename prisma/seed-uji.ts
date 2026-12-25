import { auth } from "../lib/auth";
import { prisma } from "../lib/prisma";

async function main() {
  const databaseUrl = process.env.DATABASE_URL;

  if (!databaseUrl) {
    throw new Error("DATABASE_URL tidak tersedia untuk seed uji.");
  }

  const databaseName = decodeURIComponent(
    new URL(databaseUrl).pathname.replace(/^\/+/, ""),
  );

  if (!databaseName.includes("_uji")) {
    throw new Error("Seed hanya boleh dijalankan pada database bernama *_uji.");
  }

  const password = process.env.SANDI_UJI;

  if (!password || password.length < 8 || password.length > 128) {
    throw new Error("SANDI_UJI harus diatur dengan 8-128 karakter.");
  }

  const akun = [
    {
      name: "Pengguna Satu Uji",
      email: "pengguna1@uji.local",
      role: "PENGGUNA",
    },
    {
      name: "Pengguna Dua Uji",
      email: "pengguna2@uji.local",
      role: "PENGGUNA",
    },
    {
      name: "Admin Uji",
      email: "admin@uji.local",
      role: "ADMIN",
    },
  ] as const;

  const users = [];

  try {
    for (const data of akun) {
      await auth.api.signUpEmail({
        body: {
          name: data.name,
          email: data.email,
          password,
        },
        headers: new Headers({
          origin: process.env.BETTER_AUTH_URL ?? "http://127.0.0.1:3100",
        }),
      });

      const user = await prisma.user.update({
        where: { email: data.email },
        data: { role: data.role },
        select: { id: true, email: true },
      });
      users.push(user);
    }

    const pengguna1 = users.find(
      (user) => user.email === "pengguna1@uji.local",
    );
    const pengguna2 = users.find(
      (user) => user.email === "pengguna2@uji.local",
    );

    if (!pengguna1 || !pengguna2) {
      throw new Error("Akun uji tidak berhasil dibuat.");
    }

    await prisma.item.createMany({
      data: [
        {
          id: `c9001${"0".repeat(20)}`,
          judul: "Buku catatan pengguna satu",
          kategori: "Alat Tulis",
          pemilikId: pengguna1.id,
        },
        {
          id: `c9002${"0".repeat(20)}`,
          judul: "Laptop pengguna dua",
          kategori: "Elektronik",
          pemilikId: pengguna2.id,
        },
      ],
    });

    console.log("Akun dan Item uji berhasil disiapkan.");
  } finally {
    await prisma.$disconnect();
  }
}

void main();
