import { boleh } from "@/lib/otorisasi";
import { ambilSesi } from "@/lib/dal";
import { problemResponse } from "@/lib/api/problem-details";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  const pengguna = await ambilSesi();
  const instance = new URL(request.url).pathname;

  if (!pengguna) {
    return problemResponse({
      title: "Unauthorized",
      status: 401,
      detail: "Login diperlukan untuk melihat daftar pengguna.",
      instance,
    });
  }

  if (!boleh(pengguna.peran, "pengguna:lihat")) {
    return problemResponse({
      title: "Forbidden",
      status: 403,
      detail: "Anda tidak diizinkan melihat daftar pengguna.",
      instance,
    });
  }

  const users = await prisma.user.findMany({
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
    },
  });

  return Response.json(users);
}
