import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  requireAuth: vi.fn(),
  findUnique: vi.fn(),
  transaction: vi.fn(),
  revalidatePath: vi.fn(),
  revalidateTag: vi.fn(),
  protectCheckInReceipt: vi.fn(),
}));

vi.mock("@/lib/auth/authorization", () => ({
  requireAuth: mocks.requireAuth,
}));
vi.mock("@/lib/prisma", () => ({
  prisma: {
    user: { findUnique: mocks.findUnique },
    $transaction: mocks.transaction,
  },
}));
vi.mock("next/cache", () => ({
  revalidatePath: mocks.revalidatePath,
  revalidateTag: mocks.revalidateTag,
}));
vi.mock("@/lib/crypto/checkin-receipt", () => ({
  protectCheckInReceipt: mocks.protectCheckInReceipt,
}));

const { createCheckIn } = await import("@/app/tempat/[id]/actions");

beforeEach(() => {
  vi.clearAllMocks();
  mocks.requireAuth.mockResolvedValue({ id: "user-1" });
  mocks.protectCheckInReceipt.mockReturnValue({
    receiptSignature: "sig-test",
  });
});

describe("Server Action createCheckIn", () => {
  it.each([0, -1, 1.5, Number.NaN])(
    "menolak seatId tidak valid (%s)",
    async (seatId) => {
      expect(await createCheckIn({ seatId })).toEqual({
        success: false,
        message: "ID kursi tidak valid.",
      });
      expect(mocks.findUnique).not.toHaveBeenCalled();
    },
  );

  it("mengembalikan gagal saat pengguna tidak ditemukan", async () => {
    mocks.findUnique.mockResolvedValue(null);

    expect(await createCheckIn({ seatId: 10 })).toEqual({
      success: false,
      message: "Akun pengguna tidak ditemukan.",
    });
    expect(mocks.transaction).not.toHaveBeenCalled();
  });

  it("mengembalikan pesan saat kursi sudah tidak tersedia", async () => {
    mocks.findUnique.mockResolvedValue({
      id: "user-1",
      name: "Pengguna Satu",
      email: "pengguna1@uji.local",
    });
    mocks.transaction.mockImplementation(async (callback) =>
      callback({
        seat: { updateMany: vi.fn().mockResolvedValue({ count: 0 }) },
        checkIn: { create: vi.fn(), update: vi.fn() },
      }),
    );

    expect(await createCheckIn({ seatId: 10 })).toEqual({
      success: false,
      message: "Kursi sudah tidak tersedia.",
    });
    expect(mocks.revalidateTag).not.toHaveBeenCalled();
  });

  it("menjalankan check-in dengan data dari akun sesi dan merevalidasi cache", async () => {
    const checkedInAt = new Date("2026-12-25T10:00:00.000Z");
    const seatUpdateMany = vi.fn().mockResolvedValue({ count: 1 });
    const checkInCreate = vi.fn().mockResolvedValue({
      id: 42,
      seatId: 10,
      checkedInAt,
      seat: {
        venueId: 3,
        number: 12,
        venue: { name: "Perpustakaan Kampus", slug: "perpustakaan-kampus" },
      },
    });
    const checkInUpdate = vi.fn().mockResolvedValue({ id: 42 });

    mocks.findUnique.mockResolvedValue({
      id: "user-1",
      name: "Pengguna Asli",
      email: "asli@uji.local",
    });
    mocks.transaction.mockImplementation(async (callback) =>
      callback({
        seat: { updateMany: seatUpdateMany },
        checkIn: { create: checkInCreate, update: checkInUpdate },
      }),
    );

    expect(
      await createCheckIn({
        seatId: 10,
        name: "Nama Palsu",
        email: "palsu@uji.local",
      }),
    ).toEqual({
      success: true,
      message: "Check-in berhasil dan data tersimpan ke database.",
      receipt: {
        checkInId: 42,
        seatNumber: 12,
        venueName: "Perpustakaan Kampus",
        venueSlug: "perpustakaan-kampus",
        checkedInAt: checkedInAt.toISOString(),
      },
    });
    expect(checkInCreate).toHaveBeenCalledWith({
      data: {
        seatId: 10,
        userId: "user-1",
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
    expect(mocks.protectCheckInReceipt).toHaveBeenCalledWith({
      checkInId: 42,
      userId: "user-1",
      seatId: 10,
      venueId: 3,
      checkedInAt,
      personalData: { name: "Pengguna Asli", email: "asli@uji.local" },
    });
    expect(checkInUpdate).toHaveBeenCalledWith({
      where: { id: 42 },
      data: { receiptSignature: "sig-test" },
    });
    expect(mocks.revalidateTag).toHaveBeenCalledWith("venue", "max");
    expect(mocks.revalidatePath).toHaveBeenCalledWith("/tempat");
    expect(mocks.revalidatePath).toHaveBeenCalledWith("/tempat/[id]", "page");
  });

  it("menangani nilai throw non-Error dengan pesan default", async () => {
    mocks.findUnique.mockRejectedValue("gagal-string");

    expect(await createCheckIn({ seatId: 10 })).toEqual({
      success: false,
      message: "Terjadi kesalahan saat check-in.",
    });
  });
});
