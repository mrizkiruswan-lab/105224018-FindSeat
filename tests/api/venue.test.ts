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
const { GET, POST } = await import("@/app/api/v1/venues/route");

const endpoint = "http://localhost:3000/api/v1/venues";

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

function validVenue() {
  return {
    slug: "venue-uji",
    name: "Venue Uji",
    category: "Belajar",
    location: "Gedung uji",
    description: "Venue sintetis untuk pengujian API.",
  };
}

beforeEach(async () => {
  assertProductTestDatabase();
  vi.clearAllMocks();
  authMock.mockResolvedValue({
    user: { id: "test-admin", role: "ADMIN" },
  });
  await prisma.checkIn.deleteMany();
  await prisma.seat.deleteMany();
  await prisma.venue.deleteMany();
  await prisma.venue.create({ data: validVenue() });
});

describe("API daftar Venue", () => {
  it("POST menolak Guest dengan 401", async () => {
    authMock.mockResolvedValue(null);
    const response = await POST(
      new Request(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validVenue()),
      }),
    );

    expect(response.status).toBe(401);
  });

  it("POST menolak role USER dengan 403", async () => {
    authMock.mockResolvedValue({
      user: { id: "test-user", role: "PENGGUNA" },
    });
    const response = await POST(
      new Request(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validVenue()),
      }),
    );

    expect(response.status).toBe(403);
  });

  it("GET mengembalikan satu Venue dan metadata pagination", async () => {
    const response = await GET(new Request(endpoint));
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toContain("application/json");
    expect(body.data).toHaveLength(1);
    expect(body.data[0]).toMatchObject(validVenue());
    expect(body.meta).toMatchObject({
      page: 1,
      limit: 10,
      total: 1,
      totalPages: 1,
    });
  });

  it("GET mengembalikan Problem Details untuk query yang tidak valid", async () => {
    const response = await GET(new Request(`${endpoint}?page=0`));
    const body = await response.json();

    expect(response.status).toBe(400);
    expect(response.headers.get("content-type")).toContain(
      "application/problem+json",
    );
    expect(body.status).toBe(400);
  });

  it("POST membuat Venue dan merevalidasi cache", async () => {
    const response = await POST(
      new Request(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...validVenue(),
          slug: "venue-baru",
          name: "Venue Baru",
        }),
      }),
    );
    const body = await response.json();

    expect(response.status).toBe(201);
    expect(response.headers.get("content-type")).toContain("application/json");
    expect(response.headers.get("location")).toBe(
      `${endpoint}/${body.id}`,
    );
    expect(revalidateTag).toHaveBeenCalledWith("venue", "max");
  });

  it.each([
    {
      name: "JSON rusak",
      body: "{",
      expectedStatus: 400,
    },
    {
      name: "field wajib kosong",
      body: JSON.stringify({ ...validVenue(), name: "" }),
      expectedStatus: 422,
    },
    {
      name: "kategori terlalu pendek",
      body: JSON.stringify({ ...validVenue(), category: "X" }),
      expectedStatus: 422,
    },
  ])("POST $name mengembalikan Problem Details", async ({
    body,
    expectedStatus,
  }) => {
    const response = await POST(
      new Request(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body,
      }),
    );
    const result = await response.json();

    expect(response.status).toBe(expectedStatus);
    expect(response.headers.get("content-type")).toContain(
      "application/problem+json",
    );
    expect(result.status).toBe(expectedStatus);
    expect(revalidateTag).not.toHaveBeenCalled();
  });
});
