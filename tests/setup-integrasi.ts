import { afterAll, vi } from "vitest";

vi.mock("server-only", () => ({}));

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error("DATABASE_URL tidak tersedia untuk pengujian integrasi.");
}

const databaseName = decodeURIComponent(
  new URL(databaseUrl).pathname.replace(/^\/+/, ""),
);

if (!databaseName.includes("_uji")) {
  throw new Error("Tes integrasi hanya boleh memakai database bernama *_uji.");
}

const { prisma } = await import("@/lib/prisma");

afterAll(async () => {
  await prisma.$disconnect();
});
