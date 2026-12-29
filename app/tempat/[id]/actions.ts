
"use server";

import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth/authorization";
import { revalidatePath, revalidateTag } from "next/cache";
import { protectCheckInReceipt } from "@/lib/crypto/checkin-receipt";

type CheckInInput = {
  seatId: number;
  name?: string;
  email?: string;
};

export type CheckInReceiptSummary = {
  checkInId: number;
  seatNumber: number;
  venueName: string;
  venueSlug: string;
  checkedInAt: string;
};

export type CreateCheckInResult = {
  success: boolean;
  message: string;
  receipt?: CheckInReceiptSummary;
};

export async function createCheckIn(
  data: CheckInInput,
): Promise<CreateCheckInResult> {
  // Pastikan pengguna sudah login
  const sessionUser = await requireAuth();

  // Validasi seatId
  if (!Number.isSafeInteger(data.seatId) || data.seatId <= 0) {
    return {
      success: false,
      message: "ID kursi tidak valid.",
    };
  }

  try {
    // Ambil data pengguna langsung dari database
    const user = await prisma.user.findUnique({
      where: {
        id: sessionUser.id,
      },
      select: {
        id: true,
        name: true,
        email: true,
      },
    });

    if (!user) {
      return {
        success: false,
        message: "Akun pengguna tidak ditemukan.",
      };
    }

    const receipt = await prisma.$transaction(async (tx) => {
      // Ubah status hanya jika kursi masih tersedia
      const updatedSeat = await tx.seat.updateMany({
        where: {
          id: data.seatId,
          status: "tersedia",
        },
        data: {
          status: "digunakan",
        },
      });

      // Jika tidak ada kursi yang berhasil diperbarui,
      // berarti kursi tidak tersedia atau tidak ditemukan
      if (updatedSeat.count !== 1) {
        throw new Error("Kursi sudah tidak tersedia.");
      }

      // Simpan check-in berdasarkan akun yang sedang login
      const created = await tx.checkIn.create({
        data: {
          seatId: data.seatId,
          userId: user.id,
          name: "Terenkripsi",
          email: "terenkripsi@findseat.test",
        },
        include: {
          seat: {
            include: {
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

      await tx.checkIn.update({
        where: { id: created.id },
        data: protectCheckInReceipt({
          checkInId: created.id,
          userId: user.id,
          seatId: created.seatId,
          venueId: created.seat.venueId,
          checkedInAt: created.checkedInAt,
          personalData: { name: user.name, email: user.email },
        }),
      });

      return {
        checkInId: created.id,
        seatNumber: created.seat.number,
        venueName: created.seat.venue.name,
        venueSlug: created.seat.venue.slug,
        checkedInAt: created.checkedInAt.toISOString(),
      };
    });

    revalidateTag("venue", "max");
    revalidatePath("/tempat");
    revalidatePath("/tempat/[id]", "page");

    return {
      success: true,
      message: "Check-in berhasil dan data tersimpan ke database.",
      receipt,
    };
  } catch (error) {
    return {
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Terjadi kesalahan saat check-in.",
    };
  }
}
