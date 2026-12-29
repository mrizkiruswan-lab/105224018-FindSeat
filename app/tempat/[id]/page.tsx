import { connection } from "next/server";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth/authorization";
import DetailTempatClient from "./DetailTempatClient";

export const instant = false;

export default async function DetailTempatPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await connection();
  await requireAuth();

  const { id } = await params;

  const venue = await prisma.venue.findUnique({
    where: {
      slug: id,
    },
    select: {
      id: true,
      slug: true,
      name: true,
      category: true,
      location: true,
      description: true,
      seats: {
        orderBy: {
          number: "asc",
        },
        select: {
          id: true,
          number: true,
          status: true,
          checkIns: {
            where: {
              checkedOutAt: null,
              leaveExpiresAt: { not: null },
            },
            orderBy: { checkedInAt: "desc" },
            take: 1,
            select: {
              leaveExpiresAt: true,
            },
          },
        },
      },
    },
  });

  if (!venue) {
    notFound();
  }

  const venueData = {
    id: venue.id,
    slug: venue.slug,
    name: venue.name,
    category: venue.category,
    location: venue.location,
    description: venue.description,
    totalSeats: venue.seats.length,
    seats: venue.seats.map((seat) => ({
      id: String(seat.id),
      number: seat.number,
      status: seat.status,
      leaveExpiresAt: seat.checkIns[0]?.leaveExpiresAt
        ? seat.checkIns[0].leaveExpiresAt.toISOString()
        : null,
    })),
  };

  return <DetailTempatClient venue={venueData} />;
}