import { revalidateTag } from "next/cache";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import {
  problemResponse,
  readJsonBody,
  validateBody,
} from "@/lib/api/problem-details";
import {
  checkInIdSchema,
  checkInPatchSchema,
} from "@/lib/validations/check-in";

type CheckInRouteContext = {
  params: Promise<{ checkInId: string }>;
};

async function getAuthorizedCheckIn(
  request: Request,
  checkInId: number,
) {
  const session = await auth();
  const instance = new URL(request.url).pathname;

  if (!session?.user?.id) {
    return {
      response: problemResponse({
        title: "Unauthorized",
        status: 401,
        detail: "Login diperlukan untuk mengakses CheckIn.",
        instance,
      }),
    };
  }

  const where =
    session.user.role === "ADMIN"
      ? { id: checkInId }
      : { id: checkInId, userId: session.user.id };

  const checkIn = await prisma.checkIn.findFirst({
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
  });

  if (!checkIn) {
    return {
      response: problemResponse({
        title: "Not Found",
        status: 404,
        detail: "CheckIn tidak ditemukan.",
        instance,
      }),
    };
  }

  return { checkIn, session };
}

export async function GET(
  request: Request,
  { params }: CheckInRouteContext,
) {
  const { checkInId } = await params;
  const instance = new URL(request.url).pathname;
  const id = checkInIdSchema.safeParse(checkInId);

  if (!id.success) {
    return problemResponse({
      title: "Bad Request",
      status: 400,
      detail: "ID CheckIn harus berupa bilangan bulat positif.",
      instance,
    });
  }

  const result = await getAuthorizedCheckIn(request, id.data);
  if ("response" in result) {
    return result.response;
  }

  return Response.json(result.checkIn);
}

export async function PATCH(
  request: Request,
  { params }: CheckInRouteContext,
) {
  const { checkInId } = await params;
  const instance = new URL(request.url).pathname;
  const id = checkInIdSchema.safeParse(checkInId);

  if (!id.success) {
    return problemResponse({
      title: "Bad Request",
      status: 400,
      detail: "ID CheckIn harus berupa bilangan bulat positif.",
      instance,
    });
  }

  const result = await getAuthorizedCheckIn(request, id.data);
  if ("response" in result) {
    return result.response;
  }

  const body = await readJsonBody(request);
  if (!body.success) {
    return body.response;
  }

  const validation = validateBody(checkInPatchSchema, body.data, instance);
  if (!validation.success) {
    return validation.response;
  }

  if (result.checkIn.checkedOutAt) {
    return problemResponse({
      title: "Conflict",
      status: 409,
      detail: "CheckIn sudah selesai.",
      instance,
    });
  }

  const updated = await prisma.$transaction(async (tx) => {
    const checkIn = await tx.checkIn.update({
      where: { id: id.data },
      data: { checkedOutAt: new Date() },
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

    const activeCheckIn = await tx.checkIn.count({
      where: {
        seatId: checkIn.seatId,
        checkedOutAt: null,
      },
    });

    if (activeCheckIn === 0) {
      await tx.seat.update({
        where: { id: checkIn.seatId },
        data: { status: "tersedia" },
      });
    }

    return checkIn;
  });

  revalidateTag("venue", "max");

  return Response.json(updated);
}

export async function DELETE(
  request: Request,
  { params }: CheckInRouteContext,
) {
  const { checkInId } = await params;
  const instance = new URL(request.url).pathname;
  const id = checkInIdSchema.safeParse(checkInId);

  if (!id.success) {
    return problemResponse({
      title: "Bad Request",
      status: 400,
      detail: "ID CheckIn harus berupa bilangan bulat positif.",
      instance,
    });
  }

  const result = await getAuthorizedCheckIn(request, id.data);
  if ("response" in result) {
    return result.response;
  }

  await prisma.$transaction(async (tx) => {
    await tx.checkIn.delete({ where: { id: id.data } });

    const activeCheckIn = await tx.checkIn.count({
      where: {
        seatId: result.checkIn.seatId,
        checkedOutAt: null,
      },
    });

    if (activeCheckIn === 0) {
      await tx.seat.update({
        where: { id: result.checkIn.seatId },
        data: { status: "tersedia" },
      });
    }
  });

  revalidateTag("venue", "max");

  return new Response(null, { status: 204 });
}
