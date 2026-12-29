import { expect, test } from "@playwright/test";

test("GET /api/health mengembalikan status ok dan Cache-Control no-store", async ({
  request,
}) => {
  const response = await request.get("/api/health");
  const body = await response.json();

  expect(response.status()).toBe(200);
  expect(response.headers()["cache-control"]).toBe("no-store");
  expect(body).toEqual({
    status: "ok",
    database: "connected",
  });
});
