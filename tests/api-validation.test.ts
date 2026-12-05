import { describe, expect, it } from "vitest";
import {
  problemResponse,
  readJsonBody,
  readVenueId,
  validateBody,
} from "../lib/api/problem-details";
import {
  venueCreateSchema,
  venueListQuerySchema,
  venuePatchSchema,
} from "../lib/validations/venue";

describe("API validation helpers", () => {
  it("malformed JSON returns RFC 9457 400 response", async () => {
    const result = await readJsonBody(
      new Request("http://localhost/api/v1/venues", {
        method: "POST",
        body: "{",
      }),
    );

    expect(result.success).toBe(false);
    if (result.success) {
      throw new Error("Malformed JSON should not parse successfully");
    }

    expect(result.response.status).toBe(400);
    expect(result.response.headers.get("content-type")).toBe(
      "application/problem+json",
    );
    expect(await result.response.json()).toEqual({
      type: "about:blank",
      title: "Bad Request",
      status: 400,
      detail: "Request body harus berisi JSON yang valid.",
      instance: "/api/v1/venues",
    });
  });

  it("body validation distinguishes create and non-empty partial update", () => {
    const validVenue = {
      slug: "ruang-diskusi",
      name: "Ruang Diskusi",
      category: "Belajar",
      location: "Gedung utama",
      description: "Ruang diskusi dengan tempat duduk.",
    };

    expect(venueCreateSchema.safeParse(validVenue).success).toBe(true);

    const emptyPatch = validateBody(venuePatchSchema, {});
    expect(emptyPatch.success).toBe(false);
    if (emptyPatch.success) {
      throw new Error("PATCH with no fields should be rejected");
    }
    expect(emptyPatch.response.status).toBe(422);

    const partialPatch = validateBody(venuePatchSchema, { name: "Ruang Baru" });
    expect(partialPatch).toEqual({
      success: true,
      data: { name: "Ruang Baru" },
    });
  });

  it("Venue ID accepts only positive Prisma Int values", () => {
    expect(readVenueId("12")).toEqual({ success: true, id: 12 });
    for (const id of ["0", "-1", "1.5", "2147483648"]) {
      const result = readVenueId(id);
      expect(result.success).toBe(false);
      if (result.success) {
        throw new Error(`ID ${id} should be rejected`);
      }
      expect(result.response.status).toBe(400);
    }
  });

  it("Venue list query defaults pagination and caps limit at 50", () => {
    expect(
      venueListQuerySchema.parse({ category: " Perpustakaan " }),
    ).toEqual({
      page: 1,
      limit: 10,
      category: "Perpustakaan",
    });
    expect(venueListQuerySchema.parse({ page: "2", limit: "50" })).toEqual({
      page: 2,
      limit: 50,
    });
    expect(venueListQuerySchema.safeParse({ limit: "51" }).success).toBe(false);
  });

  it("problem response always uses the problem media type", () => {
    const response = problemResponse({
      title: "Not Found",
      status: 404,
    });

    expect(response.status).toBe(404);
    expect(response.headers.get("content-type")).toBe("application/problem+json");
  });
});
