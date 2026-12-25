
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient, SeatStatus } from "../generated/prisma/client";
import { hashPassword } from "../lib/auth/password";

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL!,
});

const prisma = new PrismaClient({ adapter });

const venues = [
  {
    slug: "perpustakaan-kampus",
    name: "Perpustakaan Kampus",
    category: "Perpustakaan",
    location: "Area belajar mahasiswa",
    description:
      "Tempat membaca dan belajar dengan pilihan kursi untuk belajar mandiri.",
    totalSeats: 30,
    unavailable: [2, 5, 8, 11, 16, 19],
    temporary: [6, 10],
  },
  {
    slug: "ruang-belajar",
    name: "Ruang Belajar Bersama",
    category: "Ruang belajar",
    location: "Gedung fasilitas mahasiswa",
    description:
      "Ruang belajar bersama yang cocok untuk mengerjakan tugas dan berdiskusi.",
    totalSeats: 20,
    unavailable: [3, 7, 12, 15],
    temporary: [5, 9],
  },
  {
    slug: "coworking-space",
    name: "Coworking Space",
    category: "Coworking",
    location: "Area kerja bersama",
    description:
      "Area kerja bersama dengan tempat duduk untuk belajar dan menyelesaikan pekerjaan.",
    totalSeats: 24,
    unavailable: [1, 4, 8, 13, 18],
    temporary: [6, 11],
  },
];

async function main() {
  for (const data of venues) {
    const venue = await prisma.venue.upsert({
      where: { slug: data.slug },
      update: {
        name: data.name,
        category: data.category,
        location: data.location,
        description: data.description,
      },
      create: {
        slug: data.slug,
        name: data.name,
        category: data.category,
        location: data.location,
        description: data.description,
      },
    });

    for (let number = 1; number <= data.totalSeats; number++) {
      let status: SeatStatus = "tersedia";

      if (data.unavailable.includes(number)) {
        status = "digunakan";
      } else if (data.temporary.includes(number)) {
        status = "ditinggalkan";
      }

      await prisma.seat.upsert({
        where: {
          venueId_number: {
            venueId: venue.id,
            number,
          },
        },
        update: { status },
        create: {
          number,
          status,
          venueId: venue.id,
        },
      });
    }

    console.log(`Seed berhasil: ${data.name}`);
  }

  console.log("Semua data Venue dan Seat berhasil dimasukkan.");

  const accounts = [
    {
      name: "Admin Test",
      email: "admin@findseat.test",
      password: "AdminDemo2026!",
      role: "ADMIN" as const,
    },
    {
      name: "User Test A",
      email: "user-a@findseat.test",
      password: "UserADemo2026!",
      role: "USER" as const,
    },
    {
      name: "User Test B",
      email: "user-b@findseat.test",
      password: "UserBDemo2026!",
      role: "USER" as const,
    },
  ];

  const users = [];
  for (const account of accounts) {
    users.push(
      await prisma.user.upsert({
        where: { email: account.email },
        update: {
          name: account.name,
          passwordHash: await hashPassword(account.password),
          role: account.role,
        },
        create: {
          name: account.name,
          email: account.email,
          passwordHash: await hashPassword(account.password),
          role: account.role,
        },
      }),
    );
  }

  const syntheticEmails = accounts
    .filter((account) => account.role === "USER")
    .map((account) => account.email);
  await prisma.checkIn.deleteMany({
    where: { email: { in: syntheticEmails } },
  });

  const availableSeats = await prisma.seat.findMany({
    where: { status: "tersedia" },
    take: 2,
    orderBy: { id: "asc" },
  });

  if (availableSeats.length > 0) {
    await prisma.checkIn.create({
      data: {
        seatId: availableSeats[0].id,
        userId: users[1].id,
        name: users[1].name,
        email: users[1].email,
      },
    });
    await prisma.seat.update({
      where: { id: availableSeats[0].id },
      data: { status: "digunakan" },
    });
  }

  if (availableSeats.length > 1) {
    await prisma.checkIn.create({
      data: {
        seatId: availableSeats[1].id,
        userId: users[2].id,
        name: users[2].name,
        email: users[2].email,
      },
    });
    await prisma.seat.update({
      where: { id: availableSeats[1].id },
      data: { status: "digunakan" },
    });
  }

  console.log("Akun dan CheckIn sintetis berhasil dimasukkan.");
}

main()
  .catch((error) => {
    console.error("Seed gagal:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
