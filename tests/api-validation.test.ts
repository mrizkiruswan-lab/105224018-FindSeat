import assert from "node:assert/strict";
import test from "node:test";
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

test("malformed JSON returns RFC 9457 400 response", async () => {
  const result = await readJsonBody(
    new Request("http://localhost/api/v1/venues", {
      method: "POST",
      body: "{",
    }),
  );

  if (result.success) {
    assert.fail("Malformed JSON should not parse successfully");
  }

  assert.equal(result.response.status, 400);
  assert.equal(
    result.response.headers.get("content-type"),
    "application/problem+json",
  );
  assert.deepEqual(await result.response.json(), {
    type: "about:blank",
    title: "Bad Request",
    status: 400,
    detail: "Request body harus berisi JSON yang valid.",
    instance: "/api/v1/venues",
  });
});

test("body validation distinguishes create and non-empty partial update", () => {
  const validVenue = {
    slug: "ruang-diskusi",
    name: "Ruang Diskusi",
    category: "Belajar",
    location: "Gedung utama",
    description: "Ruang diskusi dengan tempat duduk.",
  };

  assert.equal(venueCreateSchema.safeParse(validVenue).success, true);

  const emptyPatch = validateBody(venuePatchSchema, {});
  if (emptyPatch.success) {
    assert.fail("PATCH with no fields should be rejected");
  }
  assert.equal(emptyPatch.response.status, 422);

  const partialPatch = validateBody(venuePatchSchema, { name: "Ruang Baru" });
  assert.deepEqual(partialPatch, {
    success: true,
    data: { name: "Ruang Baru" },
  });
});

test("Venue ID accepts only positive Prisma Int values", () => {
  assert.deepEqual(readVenueId("12"), { success: true, id: 12 });
  for (const id of ["0", "-1", "1.5", "2147483648"]) {
    const result = readVenueId(id);
    if (result.success) {
      assert.fail(`ID ${id} should be rejected`);
    }
    assert.equal(result.response.status, 400);
  }
});

test("Venue list query defaults pagination and caps limit at 50", () => {
  assert.deepEqual(venueListQuerySchema.parse({ category: " Perpustakaan " }), {
    page: 1,
    limit: 10,
    category: "Perpustakaan",
  });
  assert.deepEqual(
    venueListQuerySchema.parse({ page: "2", limit: "50" }),
    { page: 2, limit: 50 },
  );
  assert.equal(venueListQuerySchema.safeParse({ limit: "51" }).success, false);
});

test("problem response always uses the problem media type", () => {
  const response = problemResponse({
    title: "Not Found",
    status: 404,
  });

  assert.equal(response.status, 404);
  assert.equal(response.headers.get("content-type"), "application/problem+json");
});
