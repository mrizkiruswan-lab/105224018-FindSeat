
import "dotenv/config";
import { randomUUID } from "node:crypto";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client";
import { hashPassword } from "../lib/auth/password";

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL!,
});

const prisma = new PrismaClient({ adapter });

function requiredSeedPassword(name: string): string {
  const password = process.env[name];

  if (!password || password.length < 8 || password.length > 128) {
    throw new Error(`${name} harus diatur dengan kata sandi 8-128 karakter.`);
  }

  return password;
}

async function main() {
  const accounts = [
    {
      name: "Admin FindSeat",
      email: "admin@findseat.test",
      password: requiredSeedPassword("FINDSEAT_SEED_ADMIN_PASSWORD"),
      role: "ADMIN",
    },
    {
      name: "User FindSeat",
      email: "user@findseat.test",
      password: requiredSeedPassword("FINDSEAT_SEED_USER_PASSWORD"),
      role: "PENGGUNA",
    },
  ];

  for (const account of accounts) {
    const passwordHash = await hashPassword(account.password);

    const user = await prisma.user.upsert({
      where: { email: account.email },
      update: {
        name: account.name,
        role: account.role,
      },
      create: {
        id: randomUUID(),
        name: account.name,
        email: account.email,
        role: account.role,
      },
    });

    const credentialAccount = await prisma.account.findFirst({
      where: {
        accountId: user.id,
        providerId: "credential",
        userId: user.id,
      },
    });

    if (credentialAccount) {
      await prisma.account.update({
        where: { id: credentialAccount.id },
        data: { password: passwordHash },
      });
    } else {
      await prisma.account.create({
        data: {
          id: `credential-${user.id}`,
          accountId: user.id,
          providerId: "credential",
          password: passwordHash,
          userId: user.id,
        },
      });
    }

    console.log(`Akun berhasil dibuat: ${account.email}`);
  }
}

main()
  .catch((error) => {
    console.error("Seed akun gagal:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
