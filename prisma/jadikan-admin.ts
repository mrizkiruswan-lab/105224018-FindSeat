import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client";

async function jadikanAdmin() {
  const email = process.argv[2]?.trim().toLowerCase();
  const databaseUrl = process.env.DATABASE_URL;

  if (!email) {
    throw new Error("Gunakan: npx tsx prisma/jadikan-admin.ts <email>");
  }

  if (!databaseUrl) {
    throw new Error("DATABASE_URL belum dikonfigurasi.");
  }

  const prisma = new PrismaClient({
    adapter: new PrismaPg({ connectionString: databaseUrl }),
  });

  try {
    const user = await prisma.user.update({
      where: { email },
      data: { role: "ADMIN" },
      select: { email: true, role: true },
    });

    console.log(`Role ${user.email} diubah menjadi ${user.role}.`);
  } finally {
    await prisma.$disconnect();
  }
}

jadikanAdmin().catch((error: unknown) => {
  console.error("Gagal mengubah role admin:", error);
  process.exitCode = 1;
});
