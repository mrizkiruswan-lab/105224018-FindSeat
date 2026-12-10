import { cacheLife, cacheTag } from "next/cache";
import { prisma } from "@/lib/prisma";

export async function daftarVenuePublik() {
  "use cache";
  cacheLife("hours");
  cacheTag("venue");

  const venues = await prisma.venue.findMany({
    orderBy: {
      id: "asc",
    },
    include: {
      seats: {
        select: {
          status: true,
        },
      },
    },
  });

  const items = venues.map((venue) => ({
    id: venue.id,
    slug: venue.slug,
    name: venue.name,
    category: venue.category,
    location: venue.location,
    description: venue.description,
    totalSeats: venue.seats.length,
    availableSeats: venue.seats.filter(
      (seat) => seat.status === "tersedia",
    ).length,
  }));

  return {
    items,
    diambilPada: new Date().toISOString(),
  };
}
