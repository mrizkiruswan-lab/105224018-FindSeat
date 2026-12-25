import { z } from "zod";
import { ambilSesi } from "@/lib/dal";
import { prisma } from "@/lib/prisma";
import { problemResponse } from "@/lib/api/problem-details";
import { ambilItemMilik, hapusItemMilik } from "@/lib/layanan/item";
import { catatKejadian } from "@/lib/log-keamanan";
import { suspiciousInputDetected, writeSecurityEvent } from "@/lib/security/logging";

type ItemRouteContext = {
  params: Promise<{ id: string }>;
};

const itemIdSchema = z.cuid();
const skemaUbahItem = z.strictObject({
  tersedia: z.boolean(),
});

export async function GET(
  request: Request,
  { params }: ItemRouteContext,
) {
  const pengguna = await ambilSesi();
  const instance = new URL(request.url).pathname;

  if (!pengguna) {
    return problemResponse({
      title: "Unauthorized",
      status: 401,
      detail: "Login diperlukan untuk melihat item.",
      instance,
    });
  }

  const { id } = await params;
  const hasilValidasi = itemIdSchema.safeParse(id);

  if (!hasilValidasi.success) {
    return problemResponse({
      title: "Bad Request",
      status: 400,
      detail: "ID item tidak valid.",
      instance,
    });
  }

  const item = await ambilItemMilik(pengguna, hasilValidasi.data);

  if (!item) {
    return problemResponse({
      title: "Not Found",
      status: 404,
      detail: "Item tidak ditemukan.",
      instance,
    });
  }

  return Response.json(item);
}

export async function PATCH(
  request: Request,
  { params }: ItemRouteContext,
) {
  const p = await ambilSesi();

  if (!p) {
    return Response.json({ title: "Belum masuk" }, { status: 401 });
  }

  const { id: rawId } = await params;
  const id = itemIdSchema.safeParse(rawId);
  const body = await request.json().catch(() => null);
  const data = skemaUbahItem.safeParse(body);

  if (suspiciousInputDetected(JSON.stringify(body))) {
    writeSecurityEvent({
      level: "warning",
      event: "WEB_SUSPICIOUS_INPUT",
      source: "web",
      actorId: p?.id ?? null,
      ip: "REDACTED",
      details: {
        rute: "PATCH /api/v1/items/[id]",
        reason: "suspicious_input_pattern",
      },
    });
  }

  if (!id.success || !data.success) {
    return Response.json({ title: "Data tidak valid" }, { status: 422 });
  }

  const cakupan = p.peran === "ADMIN" ? {} : { pemilikId: p.id };
  const { count } = await prisma.item.updateMany({
    where: { id: id.data, ...cakupan },
    data: data.data,
  });

  if (count === 0) {
    writeSecurityEvent({
      level: "warning",
      event: "AUTHZ_PRIVILEGE_VIOLATION",
      source: "authorization",
      actorId: p.id,
      ip: "REDACTED",
      details: {
        status: 404,
        rute: "PATCH /api/v1/items/[id]",
      },
    });
    catatKejadian("akses_ditolak", {
      userId: p.id,
      itemId: id.data,
      rute: "PATCH /api/v1/items/[id]",
    });
    return Response.json({ title: "Item tidak ditemukan" }, { status: 404 });
  }

  return Response.json({ id: id.data, ...data.data });
}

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
