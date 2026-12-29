import { revalidateTag } from "next/cache";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import {
  problemResponse,
  readJsonBody,
  validateBody,
} from "@/lib/api/problem-details";
import {
  checkInCreateSchema,
  checkInListQuerySchema,
} from "@/lib/validations/check-in";
import { protectCheckInReceipt } from "@/lib/crypto/checkin-receipt";

export async function GET(request: Request) {
  const session = await auth();
  const instance = new URL(request.url).pathname;

  if (!session?.user?.id) {
    return problemResponse({
      title: "Unauthorized",
      status: 401,
      detail: "Login diperlukan untuk melihat CheckIn.",
      instance,
    });
  }

  const query = checkInListQuerySchema.safeParse(
    Object.fromEntries(new URL(request.url).searchParams.entries()),
  );

  if (!query.success) {
    return problemResponse({
      title: "Bad Request",
      status: 400,
      detail: "Query parameter tidak valid.",
      instance,
      extensions: {
        errors: query.error.issues.map((issue) => ({
          path: issue.path.map(String).join("."),
          message: issue.message,
        })),
      },
    });
  }

  const { page, limit } = query.data;
  const skip = (page - 1) * limit;
  const where =
    session.user.role === "ADMIN"
      ? {}
      : { userId: session.user.id };

  const [checkIns, total] = await prisma.$transaction([
    prisma.checkIn.findMany({
      where,
      include: {
        seat: {
          include: {
            venue: {
              select: { id: true, name: true, slug: true },
            },
          },
        },
      },
      orderBy: { checkedInAt: "desc" },
      skip,
      take: limit,
    }),
    prisma.checkIn.count({ where }),
  ]);

  return Response.json({
    data: checkIns,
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
  const instance = new URL(request.url).pathname;

  if (!session?.user?.id) {
    return problemResponse({
      title: "Unauthorized",
      status: 401,
      detail: "Login diperlukan untuk melakukan CheckIn.",
      instance,
    });
  }

  const body = await readJsonBody(request);
  if (!body.success) {
    return body.response;
  }

  const validation = validateBody(checkInCreateSchema, body.data, instance);
  if (!validation.success) {
    return validation.response;
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { id: true, name: true, email: true },
  });

  if (!user) {
    return problemResponse({
      title: "Unauthorized",
      status: 401,
      detail: "Akun pengguna tidak ditemukan.",
      instance,
    });
  }

  try {
    const checkIn = await prisma.$transaction(async (tx) => {
      const updatedSeat = await tx.seat.updateMany({
        where: {
          id: validation.data.seatId,
          status: "tersedia",
        },
        data: { status: "digunakan" },
      });

      if (updatedSeat.count !== 1) {
        throw new Error("SEAT_UNAVAILABLE");
      }

      const created = await tx.checkIn.create({
        data: {
          seatId: validation.data.seatId,
          userId: user.id,
          name: "Terenkripsi",
          email: "terenkripsi@findseat.test",
        },
        include: {
          seat: {
            include: {
              venue: {
                select: { id: true, name: true, slug: true },
              },
            },
          },
        },
      });

      const protectedReceipt = protectCheckInReceipt({
        checkInId: created.id,
        userId: user.id,
        seatId: created.seatId,
        venueId: created.seat.venueId,
        checkedInAt: created.checkedInAt,
        personalData: {
          name: user.name,
          email: user.email,
        },
      });

      return tx.checkIn.update({
        where: { id: created.id },
        data: protectedReceipt,
        include: {
          seat: {
            include: {
              venue: {
                select: { id: true, name: true, slug: true },
              },
            },
          },
        },
      });
    });

    revalidateTag("venue", "max");

    return Response.json(checkIn, {
      status: 201,
      headers: {
        Location: new URL(
          `/api/v1/check-ins/${checkIn.id}`,
          request.url,
        ).toString(),
      },
    });
  } catch (error) {
    if (error instanceof Error && error.message === "SEAT_UNAVAILABLE") {
      return problemResponse({
        title: "Conflict",
        status: 409,
        detail: "Kursi tidak tersedia atau tidak ditemukan.",
        instance,
      });
    }

    console.error(
      "CheckIn POST failed",
      error instanceof Error ? error.message : "UnknownError",
    );
    return problemResponse({
      title: "Internal Server Error",
      status: 500,
      detail: "Terjadi kesalahan internal saat membuat CheckIn.",
      instance,
    });
  }
}
