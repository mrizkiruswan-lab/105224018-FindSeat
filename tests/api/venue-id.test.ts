import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({
  revalidateTag: vi.fn(),
  cacheLife: vi.fn(),
  cacheTag: vi.fn(),
}));
vi.mock("@/auth", () => ({
  auth: vi.fn(async () => ({
    user: { id: "test-admin", role: "ADMIN" },
  })),
}));

const { prisma } = await import("@/lib/prisma");
const { revalidateTag } = await import("next/cache");
const { DELETE, GET, PATCH } = await import(
  "@/app/api/v1/venues/[venueId]/route"
);

const endpoint = "http://localhost:3000/api/v1/venues";
let venueId: number;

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

function routeContext(id: number) {
  return { params: Promise.resolve({ venueId: String(id) }) };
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
  await prisma.checkIn.deleteMany();
  await prisma.seat.deleteMany();
  await prisma.venue.deleteMany();
  const venue = await prisma.venue.create({ data: validVenue() });
  venueId = venue.id;
});

describe("API Venue berdasarkan ID", () => {
  it("GET mengembalikan Venue yang ditemukan", async () => {
    const response = await GET(
      new Request(`${endpoint}/${venueId}`),
      routeContext(venueId),
    );
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body).toMatchObject({ id: venueId, ...validVenue() });
  });

  it("GET mengembalikan 404 untuk Venue yang tidak ada", async () => {
    const missingId = venueId + 1;
    const response = await GET(
      new Request(`${endpoint}/${missingId}`),
      routeContext(missingId),
    );

    expect(response.status).toBe(404);
    expect(response.headers.get("content-type")).toContain(
      "application/problem+json",
    );
  });

  it("PATCH memperbarui Venue dan merevalidasi cache", async () => {
    const response = await PATCH(
      new Request(`${endpoint}/${venueId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          description: "Deskripsi Venue yang sudah diperbarui.",
        }),
      }),
      routeContext(venueId),
    );
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.description).toBe(
      "Deskripsi Venue yang sudah diperbarui.",
    );
    expect(revalidateTag).toHaveBeenCalledWith("venue", "max");
  });

  it("PATCH mengembalikan 422 untuk field yang tidak valid", async () => {
    const response = await PATCH(
      new Request(`${endpoint}/${venueId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description: "pendek" }),
      }),
      routeContext(venueId),
    );

    expect(response.status).toBe(422);
    expect(response.headers.get("content-type")).toContain(
      "application/problem+json",
    );
    expect(revalidateTag).not.toHaveBeenCalled();
  });

  it("DELETE menghapus Venue tanpa body, lalu GET mengembalikan 404", async () => {
    const response = await DELETE(
      new Request(`${endpoint}/${venueId}`, { method: "DELETE" }),
      routeContext(venueId),
    );

    expect(response.status).toBe(204);
    expect(await response.text()).toBe("");
    expect(revalidateTag).toHaveBeenCalledWith("venue", "max");

    const getResponse = await GET(
      new Request(`${endpoint}/${venueId}`),
      routeContext(venueId),
    );

    expect(getResponse.status).toBe(404);
  });

  it("DELETE mengembalikan 404 untuk Venue yang tidak ada", async () => {
    const missingId = venueId + 1;
    const response = await DELETE(
      new Request(`${endpoint}/${missingId}`, { method: "DELETE" }),
      routeContext(missingId),
    );

    expect(response.status).toBe(404);
    expect(response.headers.get("content-type")).toContain(
      "application/problem+json",
    );
    expect(revalidateTag).not.toHaveBeenCalled();
  });
});
