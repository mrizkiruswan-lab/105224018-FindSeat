import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const emailUji = "checkpoint10-role-injection@contoh.test";
const { auth } = await import("@/lib/auth");
const { prisma } = await import("@/lib/prisma");
const { bersihkanDataUji, buatDataUji } = await import("../data-uji");

beforeEach(async () => {
  await buatDataUji();
  await prisma.user.deleteMany({ where: { email: emailUji } });
});

afterEach(async () => {
  await prisma.user.deleteMany({ where: { email: emailUji } });
  await bersihkanDataUji();
});

describe("injeksi role pada pendaftaran", () => {
  it("mengabaikan role ADMIN yang dikirim dari client", async () => {
    const response = await auth.handler(
      new Request("http://localhost:3000/api/auth/sign-up/email", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          origin: "http://localhost:3000",
        },
        body: JSON.stringify({
          name: "Uji Injeksi",
          email: emailUji,
          password: "KataSandiUji2026!",
          role: "ADMIN",
        }),
      }),
    );

    const user = await prisma.user.findUnique({
      where: { email: emailUji },
      select: { role: true },
    });

    expect(response.status).toBe(200);
    expect(user?.role).toBe("PENGGUNA");
  });
});
