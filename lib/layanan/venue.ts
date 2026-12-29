import { cacheLife, cacheTag } from "next/cache";
import { prisma } from "@/lib/prisma";

type VenueSummaryRow = {
  id: number;
  slug: string;
  name: string;
  category: string;
  location: string;
  description: string;
  totalSeats: number;
  availableSeats: number;
};

export async function daftarVenuePublik() {
  "use cache";
  cacheLife("hours");
  cacheTag("venue");

  const items = await prisma.$queryRaw<VenueSummaryRow[]>`
    SELECT
      v.id,
      v.slug,
      v.name,
      v.category,
      v.location,
      v.description,
      COUNT(s.id)::int AS "totalSeats",
      COUNT(s.id) FILTER (WHERE s.status = 'tersedia')::int AS "availableSeats"
    FROM "Venue" v
    LEFT JOIN "Seat" s ON s."venueId" = v.id
    GROUP BY v.id
    ORDER BY v.id ASC
  `;

  return {
    items,
    diambilPada: new Date().toISOString(),
  };
}
