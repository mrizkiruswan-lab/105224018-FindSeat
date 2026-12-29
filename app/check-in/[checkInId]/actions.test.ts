import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  requireAuth: vi.fn(),
  transaction: vi.fn(),
  revalidatePath: vi.fn(),
  revalidateTag: vi.fn(),
}));

vi.mock("@/lib/auth/authorization", () => ({
  requireAuth: mocks.requireAuth,
}));
vi.mock("@/lib/prisma", () => ({
  prisma: { $transaction: mocks.transaction },
}));
vi.mock("next/cache", () => ({
  revalidatePath: mocks.revalidatePath,
  revalidateTag: mocks.revalidateTag,
}));

const {
  finishCheckOut,
  returnFromTemporaryLeave,
  startTemporaryLeave,
} = await import("@/app/check-in/[checkInId]/actions");

beforeEach(() => {
  vi.clearAllMocks();
  mocks.requireAuth.mockResolvedValue({ id: "admin-1", role: "ADMIN" });
});

describe("Temporary leave & QR return actions", () => {
  it("menolak pengguna biasa (bukan ADMIN) pada seluruh aksi scan", async () => {
    mocks.requireAuth.mockResolvedValue({ id: "user-1", role: "PENGGUNA" });

    expect((await startTemporaryLeave(7)).success).toBe(false);
    expect((await returnFromTemporaryLeave(7)).success).toBe(false);
    expect((await finishCheckOut(7)).success).toBe(false);
    expect(mocks.transaction).not.toHaveBeenCalled();
  });

  it("startTemporaryLeave menandai kursi ditinggalkan dengan batas 1 jam", async () => {
    const checkInUpdate = vi.fn().mockResolvedValue({});
    const seatUpdate = vi.fn().mockResolvedValue({});
    mocks.transaction.mockImplementation(async (callback) =>
      callback({
        checkIn: {
          findUnique: vi.fn().mockResolvedValue({
            id: 7,
            seatId: 12,
            checkedOutAt: null,
            leftAt: null,
          }),
          update: checkInUpdate,
        },
        seat: { update: seatUpdate },
      }),
    );

    const before = Date.now();
    const res = await startTemporaryLeave(7);
    const after = Date.now();

    expect(res.success).toBe(true);
    expect(res.leaveExpiresAt).toBeTruthy();
    const expiresMs = new Date(res.leaveExpiresAt!).getTime();
    expect(expiresMs).toBeGreaterThanOrEqual(before + 60 * 60 * 1000 - 1000);
    expect(expiresMs).toBeLessThanOrEqual(after + 60 * 60 * 1000 + 1000);
    expect(seatUpdate).toHaveBeenCalledWith({
      where: { id: 12 },
      data: { status: "ditinggalkan" },
    });
    expect(mocks.revalidateTag).toHaveBeenCalledWith("venue", "max");
  });

  it("returnFromTemporaryLeave mengaktifkan kembali kursi jika belum lewat 1 jam", async () => {
    const checkInUpdate = vi.fn().mockResolvedValue({});
    const seatUpdate = vi.fn().mockResolvedValue({});
    mocks.transaction.mockImplementation(async (callback) =>
      callback({
        checkIn: {
          findUnique: vi.fn().mockResolvedValue({
            id: 7,
            seatId: 12,
            checkedOutAt: null,
            leftAt: new Date(Date.now() - 10 * 60 * 1000),
            leaveExpiresAt: new Date(Date.now() + 50 * 60 * 1000),
          }),
          update: checkInUpdate,
        },
        seat: { update: seatUpdate },
      }),
    );

    const res = await returnFromTemporaryLeave(7);
    expect(res.success).toBe(true);
    expect(res.expired).toBe(false);
    expect(checkInUpdate).toHaveBeenCalledWith({
      where: { id: 7 },
      data: { leftAt: null, leaveExpiresAt: null },
    });
    expect(seatUpdate).toHaveBeenCalledWith({
      where: { id: 12 },
      data: { status: "digunakan" },
    });
  });

  it("returnFromTemporaryLeave menolak QR dan membebaskan kursi jika lewat 1 jam", async () => {
    const checkInUpdate = vi.fn().mockResolvedValue({});
    const seatUpdate = vi.fn().mockResolvedValue({});
    mocks.transaction.mockImplementation(async (callback) =>
      callback({
        checkIn: {
          findUnique: vi.fn().mockResolvedValue({
            id: 7,
            seatId: 12,
            checkedOutAt: null,
            leftAt: new Date(Date.now() - 65 * 60 * 1000),
            leaveExpiresAt: new Date(Date.now() - 5 * 60 * 1000),
          }),
          update: checkInUpdate,
        },
        seat: { update: seatUpdate },
      }),
    );

    const res = await returnFromTemporaryLeave(7);
    expect(res.success).toBe(false);
    expect(res.expired).toBe(true);
    expect(res.message).toContain("ditolak");
    expect(seatUpdate).toHaveBeenCalledWith({
      where: { id: 12 },
      data: { status: "tersedia" },
    });
    expect(mocks.revalidateTag).toHaveBeenCalledWith("venue", "max");
  });

  it("finishCheckOut mengakhiri sesi dan mengembalikan kursi menjadi tersedia", async () => {
    const checkInUpdate = vi.fn().mockResolvedValue({});
    const seatUpdate = vi.fn().mockResolvedValue({});
    mocks.transaction.mockImplementation(async (callback) =>
      callback({
        checkIn: {
          findUnique: vi.fn().mockResolvedValue({
            id: 7,
            seatId: 12,
            checkedOutAt: null,
          }),
          update: checkInUpdate,
        },
        seat: { update: seatUpdate },
      }),
    );

    const res = await finishCheckOut(7);
    expect(res.success).toBe(true);
    expect(seatUpdate).toHaveBeenCalledWith({
      where: { id: 12 },
      data: { status: "tersedia" },
    });
  });
});
