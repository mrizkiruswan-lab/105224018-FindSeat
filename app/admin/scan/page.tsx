import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth/authorization";
import AdminScanClient from "./AdminScanClient";

export const instant = false;

export default async function AdminScanPage() {
  await connection();
  await requireAdmin();

  const activeCheckIns = await prisma.checkIn.findMany({
    where: { checkedOutAt: null },
    orderBy: { checkedInAt: "desc" },
    select: {
      id: true,
      checkedInAt: true,
      leftAt: true,
      leaveExpiresAt: true,
      seat: {
        select: {
          number: true,
          status: true,
          venue: {
            select: {
              name: true,
              slug: true,
            },
          },
        },
      },
    },
  });

  const rows = activeCheckIns.map((item) => ({
    id: item.id,
    seatNumber: item.seat.number,
    seatStatus: item.seat.status,
    venueName: item.seat.venue.name,
    checkedInAt: item.checkedInAt.toISOString(),
    leaveExpiresAt: item.leaveExpiresAt
      ? item.leaveExpiresAt.toISOString()
      : null,
  }));

  return <AdminScanClient activeCheckIns={rows} />;
}
