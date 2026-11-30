import { prisma } from "@/lib/prisma";
import { problemResponse, readVenueId } from "@/lib/api/problem-details";

type VenueSeatsRouteContext = {
  params: Promise<{ venueId: string }>;
};

export async function GET(
  request: Request,
  { params }: VenueSeatsRouteContext,
) {
  const { venueId } = await params;
  const instance = new URL(request.url).pathname;
  const parsedId = readVenueId(venueId, instance);

  if (!parsedId.success) {
    return parsedId.response;
  }

  const venue = await prisma.venue.findUnique({
    where: { id: parsedId.id },
    select: {
      seats: {
        orderBy: { number: "asc" },
      },
    },
  });

  if (!venue) {
    return problemResponse({
      title: "Not Found",
      status: 404,
      detail: "Venue tidak ditemukan.",
      instance,
    });
  }

  return Response.json({
    data: venue.seats,
    meta: {
      total: venue.seats.length,
    },
  });
}
