import { z } from "zod";
import { ambilSesi } from "@/lib/dal";
import { problemResponse } from "@/lib/api/problem-details";
import { hapusItemMilik } from "@/lib/layanan/item";

type ItemRouteContext = {
  params: Promise<{ id: string }>;
};

const itemIdSchema = z.cuid();

export async function DELETE(
  request: Request,
  { params }: ItemRouteContext,
) {
  const pengguna = await ambilSesi();
  const instance = new URL(request.url).pathname;

  if (!pengguna) {
    return problemResponse({
      title: "Unauthorized",
      status: 401,
      detail: "Login diperlukan untuk menghapus Item.",
      instance,
    });
  }

  const { id } = await params;
  const hasilValidasi = itemIdSchema.safeParse(id);

  if (!hasilValidasi.success) {
    return problemResponse({
      title: "Bad Request",
      status: 400,
      detail: "ID Item harus berupa CUID yang valid.",
      instance,
    });
  }

  const hasilHapus = await hapusItemMilik(pengguna, hasilValidasi.data);

  if (hasilHapus.count === 0) {
    return problemResponse({
      title: "Not Found",
      status: 404,
      detail: "Item tidak ditemukan.",
      instance,
    });
  }

  return new Response(null, { status: 204 });
}
