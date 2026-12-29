import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({
  revalidateTag: vi.fn(),
  cacheLife: vi.fn(),
  cacheTag: vi.fn(),
}));

const { authMock } = vi.hoisted(() => ({
  authMock: vi.fn(),
}));
vi.mock("@/auth", () => ({
  auth: authMock,
}));

const { prisma } = await import("@/lib/prisma");
const { revalidateTag } = await import("next/cache");
const { POST } = await import("@/app/api/v1/check-ins/route");
const checkInRoute = await import(
  "@/app/api/v1/check-ins/[checkInId]/route"
);
const verifyRoute = await import(
  "@/app/api/v1/check-ins/[checkInId]/verify/route"
);

const endpoint = "http://localhost:3000/api/v1/check-ins";

function assertProductTestDatabase() {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error("DATABASE_URL tidak tersedia untuk pengujian.");
  }

  const databaseName = decodeURIComponent(
    new URL(databaseUrl).pathname.replace(/^\/+/, ""),
  );
  if (!databaseName.includes("_uji")) {
    throw new Error("Tes API hanya boleh memakai database bernama *_uji.");
  }
}

beforeEach(async () => {
  assertProductTestDatabase();
  vi.clearAllMocks();
  await prisma.checkIn.deleteMany();
  await prisma.seat.deleteMany();
  await prisma.venue.deleteMany();
  await prisma.user.deleteMany({
    where: { email: { contains: "@checkin.test" } },
  });

  await prisma.user.createMany({
    data: [
      {
        id: "9001",
        name: "User A",
        email: "a@checkin.test",
        passwordHash: "synthetic",
        role: "PENGGUNA",
      },
      {
        id: "9002",
        name: "User B",
        email: "b@checkin.test",
        passwordHash: "synthetic",
        role: "PENGGUNA",
      },
    ],
  });
});

async function createFixture() {
  const userA = await prisma.user.findUniqueOrThrow({
    where: { email: "a@checkin.test" },
  });
  const userB = await prisma.user.findUniqueOrThrow({
    where: { email: "b@checkin.test" },
  });
  const venue = await prisma.venue.create({
    data: {
      slug: "venue-checkin",
      name: "Venue CheckIn",
      category: "Belajar",
      location: "Gedung uji",
      description: "Venue sintetis untuk pengujian kepemilikan.",
    },
  });
  const seat = await prisma.seat.create({
    data: {
      venueId: venue.id,
      number: 1,
      status: "tersedia",
    },
  });
  return { userA, userB, seat };
}

describe("API CheckIn", () => {
  it("menolak akses Guest pada POST", async () => {
    authMock.mockResolvedValue(null);
    const response = await POST(
      new Request(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ seatId: 1 }),
      }),
    );

    expect(response.status).toBe(401);
    expect(response.headers.get("content-type")).toContain(
      "application/problem+json",
    );
  });

  it("User dapat membuat dan melihat CheckIn miliknya", async () => {
    const { userA, seat } = await createFixture();
    authMock.mockResolvedValue({
      user: { id: String(userA.id), role: "PENGGUNA" },
    });

    const createResponse = await POST(
      new Request(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ seatId: seat.id }),
      }),
    );
    const created = await createResponse.json();

    expect(createResponse.status).toBe(201);
    expect(revalidateTag).toHaveBeenCalledWith("venue", "max");

    const getResponse = await checkInRoute.GET(
      new Request(`${endpoint}/${created.id}`),
      { params: Promise.resolve({ checkInId: String(created.id) }) },
    );
    expect(getResponse?.status).toBe(200);

    const verifyResponse = await verifyRoute.GET(
      new Request(`${endpoint}/${created.id}/verify`),
      { params: Promise.resolve({ checkInId: String(created.id) }) },
    );
    const verification = await verifyResponse.json();
    expect(verifyResponse.status).toBe(200);
    expect(verification.valid).toBe(true);
    expect(verification.algorithm).toBe("Ed25519");
  });

  it("User tidak dapat melihat CheckIn milik User lain", async () => {
    const { userA, userB, seat } = await createFixture();
    const checkIn = await prisma.checkIn.create({
      data: {
        seatId: seat.id,
        userId: userB.id,
        name: userB.name,
        email: userB.email,
      },
    });
    authMock.mockResolvedValue({
      user: { id: String(userA.id), role: "PENGGUNA" },
    });

    const response = await checkInRoute.GET(
      new Request(`${endpoint}/${checkIn.id}`),
      { params: Promise.resolve({ checkInId: String(checkIn.id) }) },
    );

    expect(response?.status).toBe(404);
    expect(response?.headers.get("content-type")).toContain(
      "application/problem+json",
    );
  });

  it("Admin dapat melihat CheckIn milik pengguna lain", async () => {
    const { userB, seat } = await createFixture();
    const checkIn = await prisma.checkIn.create({
      data: {
        seatId: seat.id,
        userId: userB.id,
        name: userB.name,
        email: userB.email,
      },
    });
    authMock.mockResolvedValue({
      user: { id: "999", role: "ADMIN" },
    });

    const response = await checkInRoute.GET(
      new Request(`${endpoint}/${checkIn.id}`),
      { params: Promise.resolve({ checkInId: String(checkIn.id) }) },
    );

    expect(response?.status).toBe(200);
  });

  it("POST mengembalikan 422 untuk body tidak valid", async () => {
    const { userA } = await createFixture();
    authMock.mockResolvedValue({
      user: { id: String(userA.id), role: "PENGGUNA" },
    });

    const response = await POST(
      new Request(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ seatId: 0 }),
      }),
    );

    expect(response.status).toBe(422);
  });

  it("PATCH dan DELETE hanya dapat mengubah CheckIn milik sendiri", async () => {
    const { userA, seat } = await createFixture();
    const checkIn = await prisma.checkIn.create({
      data: {
        seatId: seat.id,
        userId: userA.id,
        name: userA.name,
        email: userA.email,
      },
    });
    authMock.mockResolvedValue({
      user: { id: String(userA.id), role: "PENGGUNA" },
    });

    const patchResponse = await checkInRoute.PATCH(
      new Request(`${endpoint}/${checkIn.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ checkedOut: true }),
      }),
      { params: Promise.resolve({ checkInId: String(checkIn.id) }) },
    );
    expect(patchResponse?.status).toBe(200);
    expect(revalidateTag).toHaveBeenCalledWith("venue", "max");

    const deleteResponse = await checkInRoute.DELETE(
      new Request(`${endpoint}/${checkIn.id}`, { method: "DELETE" }),
      { params: Promise.resolve({ checkInId: String(checkIn.id) }) },
    );
    expect(deleteResponse?.status).toBe(204);
    expect(revalidateTag).toHaveBeenCalledTimes(2);
  });
});
