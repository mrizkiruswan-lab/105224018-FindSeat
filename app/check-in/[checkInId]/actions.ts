"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth/authorization";
import { checkInIdSchema } from "@/lib/validations/check-in";

const MAX_LEAVE_DURATION_MS = 60 * 60 * 1000; // 1 jam

export type LeaveActionResult = {
  success: boolean;
  expired?: boolean;
  message: string;
  leaveExpiresAt?: string | null;
};

function revalidateCheckInViews(checkInId: number) {
  revalidateTag("venue", "max");
  revalidatePath("/tempat");
  revalidatePath("/tempat/[id]", "page");
  revalidatePath(`/check-in/${checkInId}`);
}

export async function startTemporaryLeave(
  checkInId: number,
): Promise<LeaveActionResult> {
  const sessionUser = await requireAuth();
  if (sessionUser.role !== "ADMIN") {
    return {
      success: false,
      message: "Hanya admin yang dapat melakukan scan check-out sementara.",
    };
  }
  const parsedId = checkInIdSchema.safeParse(checkInId);

  if (!parsedId.success) {
    return { success: false, message: "ID Check-in tidak valid." };
  }

  try {
    const now = new Date();
    const expiresAt = new Date(now.getTime() + MAX_LEAVE_DURATION_MS);

    await prisma.$transaction(async (tx) => {
      const checkIn = await tx.checkIn.findUnique({
        where: { id: parsedId.data },
        select: { id: true, seatId: true, checkedOutAt: true, leftAt: true },
      });

      if (!checkIn) {
        throw new Error("NOT_FOUND");
      }
      if (checkIn.checkedOutAt) {
        throw new Error("ALREADY_CHECKED_OUT");
      }
      if (checkIn.leftAt) {
        throw new Error("ALREADY_LEFT");
      }

      await tx.checkIn.update({
        where: { id: checkIn.id },
        data: {
          leftAt: now,
          leaveExpiresAt: expiresAt,
        },
      });

      await tx.seat.update({
        where: { id: checkIn.seatId },
        data: { status: "ditinggalkan" },
      });
    });

    revalidateCheckInViews(parsedId.data);

    return {
      success: true,
      message:
        "Kursi ditandai ditinggalkan sementara. Batas waktu kembali maksimal 1 jam.",
      leaveExpiresAt: expiresAt.toISOString(),
    };
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "NOT_FOUND") {
        return { success: false, message: "Data check-in tidak ditemukan." };
      }
      if (error.message === "ALREADY_CHECKED_OUT") {
        return { success: false, message: "Check-in ini sudah selesai." };
      }
      if (error.message === "ALREADY_LEFT") {
        return {
          success: false,
          message: "Kursi saat ini sudah berstatus ditinggalkan sementara.",
        };
      }
    }

    return {
      success: false,
      message: "Gagal memperbarui status ditinggalkan sementara.",
    };
  }
}

export async function returnFromTemporaryLeave(
  checkInId: number,
): Promise<LeaveActionResult> {
  const sessionUser = await requireAuth();
  if (sessionUser.role !== "ADMIN") {
    return {
      success: false,
      message: "Hanya admin yang dapat melakukan scan masuk kembali.",
    };
  }
  const parsedId = checkInIdSchema.safeParse(checkInId);

  if (!parsedId.success) {
    return { success: false, message: "ID Check-in tidak valid." };
  }

  try {
    const now = new Date();

    const outcome = await prisma.$transaction(async (tx) => {
      const checkIn = await tx.checkIn.findUnique({
        where: { id: parsedId.data },
        select: {
          id: true,
          seatId: true,
          checkedOutAt: true,
          leftAt: true,
          leaveExpiresAt: true,
        },
      });

      if (!checkIn) {
        return { status: "not_found" as const };
      }
      if (checkIn.checkedOutAt) {
        return { status: "checked_out" as const };
      }
      if (!checkIn.leftAt || !checkIn.leaveExpiresAt) {
        return { status: "not_left" as const };
      }

      if (now.getTime() > checkIn.leaveExpiresAt.getTime()) {
        await tx.checkIn.update({
          where: { id: checkIn.id },
          data: { checkedOutAt: now },
        });
        await tx.seat.update({
          where: { id: checkIn.seatId },
          data: { status: "tersedia" },
        });
        return { status: "expired" as const };
      }

      await tx.checkIn.update({
        where: { id: checkIn.id },
        data: { leftAt: null, leaveExpiresAt: null },
      });
      await tx.seat.update({
        where: { id: checkIn.seatId },
        data: { status: "digunakan" },
      });
      return { status: "returned" as const };
    });

    if (outcome.status === "not_found") {
      return { success: false, message: "Data check-in tidak ditemukan." };
    }
    if (outcome.status === "checked_out") {
      return {
        success: false,
        expired: true,
        message: "QR code ditolak karena sesi check-in sudah berakhir.",
      };
    }
    if (outcome.status === "not_left") {
      return {
        success: false,
        message: "Kursi tidak sedang berstatus ditinggalkan sementara.",
      };
    }

    revalidateCheckInViews(parsedId.data);

    if (outcome.status === "expired") {
      return {
        success: false,
        expired: true,
        message:
          "QR code ditolak karena melebihi batas waktu 1 jam. Kursi otomatis dikembalikan menjadi tersedia.",
        leaveExpiresAt: null,
      };
    }

    return {
      success: true,
      expired: false,
      message:
        "QR code diterima. Status kursi diperbarui dari ditinggalkan menjadi digunakan.",
      leaveExpiresAt: null,
    };
  } catch {
    return {
      success: false,
      message: "Terjadi kesalahan saat memverifikasi kembalinya kursi.",
    };
  }
}

export async function finishCheckOut(
  checkInId: number,
): Promise<LeaveActionResult> {
  const sessionUser = await requireAuth();
  if (sessionUser.role !== "ADMIN") {
    return {
      success: false,
      message: "Hanya admin yang dapat menyelesaikan check-out.",
    };
  }
  const parsedId = checkInIdSchema.safeParse(checkInId);

  if (!parsedId.success) {
    return { success: false, message: "ID Check-in tidak valid." };
  }

  try {
    const now = new Date();

    await prisma.$transaction(async (tx) => {
      const checkIn = await tx.checkIn.findUnique({
        where: { id: parsedId.data },
        select: { id: true, seatId: true, checkedOutAt: true },
      });

      if (!checkIn) {
        throw new Error("NOT_FOUND");
      }
      if (checkIn.checkedOutAt) {
        throw new Error("ALREADY_CHECKED_OUT");
      }

      await tx.checkIn.update({
        where: { id: checkIn.id },
        data: { checkedOutAt: now },
      });
      await tx.seat.update({
        where: { id: checkIn.seatId },
        data: { status: "tersedia" },
      });
    });

    revalidateCheckInViews(parsedId.data);

    return {
      success: true,
      message: "Check-out selesai. Kursi kembali tersedia.",
    };
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "NOT_FOUND") {
        return { success: false, message: "Data check-in tidak ditemukan." };
      }
      if (error.message === "ALREADY_CHECKED_OUT") {
        return { success: false, message: "Check-in ini sudah selesai." };
      }
    }

    return { success: false, message: "Gagal melakukan check-out." };
  }
}
