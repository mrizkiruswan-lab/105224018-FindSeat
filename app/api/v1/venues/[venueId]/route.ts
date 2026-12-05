import { auth } from "@/auth";
import { revalidateTag } from "next/cache";
import { prisma } from "@/lib/prisma";
import { problemResponse, readJsonBody, readVenueId, validateBody } from "@/lib/api/problem-details";
import { venuePatchSchema } from "@/lib/validations/venue";

type VenueRouteContext = {
  params: Promise<{ venueId: string }>;
};

function getPrismaErrorCode(error: unknown): string | undefined {
  if (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    typeof error.code === "string"
  ) {
    return error.code;
  }

  return undefined;
}

async function getAdminError(request: Request): Promise<Response | null> {
  const instance = new URL(request.url).pathname;
  const session = await auth();

  if (!session?.user?.id) {
    return problemResponse({
      title: "Unauthorized",
      status: 401,
      detail: "Login diperlukan untuk mengubah Venue.",
      instance,
    });
  }

  if (session.user.role !== "ADMIN") {
    return problemResponse({
      title: "Forbidden",
      status: 403,
      detail: "Hanya admin yang dapat mengubah Venue.",
      instance,
    });
  }

  return null;
}

export async function GET(
  request: Request,
  { params }: VenueRouteContext,
) {
  const { venueId } = await params;
  const parsedId = readVenueId(venueId, new URL(request.url).pathname);

  if (!parsedId.success) {
    return parsedId.response;
  }

  const venue = await prisma.venue.findUnique({
    where: { id: parsedId.id },
  });

  if (!venue) {
    return problemResponse({
      title: "Not Found",
      status: 404,
      detail: "Venue tidak ditemukan.",
      instance: new URL(request.url).pathname,
    });
  }

  return Response.json(venue);
}

export async function PATCH(
  request: Request,
  { params }: VenueRouteContext,
) {
  const adminError = await getAdminError(request);
  if (adminError) {
    return adminError;
  }

  const { venueId } = await params;
  const instance = new URL(request.url).pathname;
  const parsedId = readVenueId(venueId, instance);

  if (!parsedId.success) {
    return parsedId.response;
  }

  const body = await readJsonBody(request);
  if (!body.success) {
    return body.response;
  }

  const validation = validateBody(venuePatchSchema, body.data, instance);
  if (!validation.success) {
    return validation.response;
  }

  try {
    const venue = await prisma.venue.update({
      where: { id: parsedId.id },
      data: validation.data,
    });

    revalidateTag("venue", "max");

    return Response.json(venue);
  } catch (error) {
    const code = getPrismaErrorCode(error);

    if (code === "P2025") {
      return problemResponse({
        title: "Not Found",
        status: 404,
        detail: "Venue tidak ditemukan.",
        instance,
      });
    }

    if (code === "P2002") {
      return problemResponse({
        title: "Conflict",
        status: 409,
        detail: "Slug Venue sudah digunakan.",
        instance,
      });
    }

    throw error;
  }
}

export async function DELETE(
  request: Request,
  { params }: VenueRouteContext,
) {
  const adminError = await getAdminError(request);
  if (adminError) {
    return adminError;
  }

  const { venueId } = await params;
  const instance = new URL(request.url).pathname;
  const parsedId = readVenueId(venueId, instance);

  if (!parsedId.success) {
    return parsedId.response;
  }

  try {
    await prisma.venue.delete({
      where: { id: parsedId.id },
    });
  } catch (error) {
    const code = getPrismaErrorCode(error);

    if (code === "P2025") {
      return problemResponse({
        title: "Not Found",
        status: 404,
        detail: "Venue tidak ditemukan.",
        instance,
      });
    }

    if (code === "P2003" || code === "P2014") {
      return problemResponse({
        title: "Conflict",
        status: 409,
        detail:
          "Venue tidak dapat dihapus karena masih memiliki kursi atau relasi yang membatasi penghapusan.",
        instance,
      });
    }

    throw error;
  }

  revalidateTag("venue", "max");

  return new Response(null, { status: 204 });
}
