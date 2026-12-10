import { auth } from "@/auth";
import { revalidateTag } from "next/cache";
import { prisma } from "@/lib/prisma";
import { problemResponse, readJsonBody, validateBody } from "@/lib/api/problem-details";
import {
  venueCreateSchema,
  venueListQuerySchema,
} from "@/lib/validations/venue";

function isUniqueConstraintError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === "P2002"
  );
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const query = venueListQuerySchema.safeParse(
    Object.fromEntries(url.searchParams.entries()),
  );

  if (!query.success) {
    return problemResponse({
      title: "Bad Request",
      status: 400,
      detail: "Query parameter tidak valid.",
      instance: url.pathname,
      extensions: {
        errors: query.error.issues.map((issue) => ({
          path: issue.path.map(String).join("."),
          message: issue.message,
        })),
      },
    });
  }

  const { page, limit, category } = query.data;
  const skip = (page - 1) * limit;

  if (!Number.isSafeInteger(skip)) {
    return problemResponse({
      title: "Bad Request",
      status: 400,
      detail: "Kombinasi halaman dan batas terlalu besar.",
      instance: url.pathname,
    });
  }

  const where = category === undefined ? {} : { category };
  const [venues, total] = await prisma.$transaction([
    prisma.venue.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip,
      take: limit,
    }),
    prisma.venue.count({ where }),
  ]);

  return Response.json({
    data: venues,
    meta: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  });
}

export async function POST(request: Request) {
  const session = await auth();

  if (!session?.user?.id) {
    return problemResponse({
      title: "Unauthorized",
      status: 401,
      detail: "Login diperlukan untuk membuat Venue.",
      instance: new URL(request.url).pathname,
    });
  }

  if (session.user.role !== "ADMIN") {
    return problemResponse({
      title: "Forbidden",
      status: 403,
      detail: "Hanya admin yang dapat membuat Venue.",
      instance: new URL(request.url).pathname,
    });
  }

  const body = await readJsonBody(request);
  if (!body.success) {
    return body.response;
  }

  const validation = validateBody(
    venueCreateSchema,
    body.data,
    new URL(request.url).pathname,
  );
  if (!validation.success) {
    return validation.response;
  }

  try {
    const venue = await prisma.venue.create({
      data: validation.data,
    });

    revalidateTag("venue", "max");

    return Response.json(venue, {
      status: 201,
      headers: {
        Location: new URL(`/api/v1/venues/${venue.id}`, request.url).toString(),
      },
    });
  } catch (error) {
    if (isUniqueConstraintError(error)) {
      return problemResponse({
        title: "Conflict",
        status: 409,
        detail: "Slug Venue sudah digunakan.",
        instance: new URL(request.url).pathname,
      });
    }

    throw error;
  }
}
