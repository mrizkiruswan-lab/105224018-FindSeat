import { randomUUID } from "node:crypto";
import { Pool } from "pg";
import {
  expect,
  request as playwrightRequest,
  test,
} from "@playwright/test";

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error("DATABASE_URL tidak tersedia untuk pengujian E2E.");
}

const databaseName = decodeURIComponent(
  new URL(databaseUrl).pathname.replace(/^\/+/, ""),
);

if (!databaseName.includes("_uji")) {
  throw new Error("Pengujian E2E hanya boleh memakai database bernama *_uji.");
}

const pool = new Pool({ connectionString: databaseUrl });
const itemPengguna2Id = `c9002${"0".repeat(20)}`;

test.afterAll(async () => {
  await pool.end();
});

test("GET /item/baru tanpa login dialihkan ke /masuk", async ({
  browser,
}) => {
  const context = await browser.newContext({
    storageState: { cookies: [], origins: [] },
  });

  try {
    expect(await context.cookies()).toEqual([]);
    const page = await context.newPage();
    await page.goto("http://127.0.0.1:3100/item/baru");
    await expect(page).toHaveURL(/\/masuk$/);
  } finally {
    await context.close();
  }
});

test("POST /api/v1/items tanpa login memberi 401 dan tidak membuat item", async () => {
  const judul = `Item tanpa sesi ${randomUUID()}`;
  const anonymousRequest = await playwrightRequest.newContext({
    baseURL: "http://127.0.0.1:3100",
    storageState: { cookies: [], origins: [] },
  });

  try {
    expect((await anonymousRequest.storageState()).cookies).toEqual([]);
    const response = await anonymousRequest.post("/api/v1/items", {
      data: { judul, kategori: "Perlengkapan" },
    });
    expect(response.status()).toBe(401);

    const result = await pool.query<{ count: number }>(
      'SELECT COUNT(*)::int AS count FROM "Item" WHERE "judul" = $1',
      [judul],
    );
    expect(result.rows).toEqual([{ count: 0 }]);
  } finally {
    await anonymousRequest.dispose();
  }
});

test.describe("akses sebagai pengguna1", () => {
  test.use({ storageState: "playwright/.auth/pengguna1.json" });

  test("GET /api/v1/pengguna mengembalikan 403 tanpa email", async ({
    page,
  }) => {
    const response = await page.request.get("/api/v1/pengguna");
    expect(response.status()).toBe(403);
    expect(await response.text()).not.toContain("@uji.local");
  });

  test("GET item pengguna2 mengembalikan 404 tanpa judulnya", async ({
    page,
  }) => {
    const response = await page.request.get(
      `/api/v1/items/${itemPengguna2Id}`,
    );
    expect(response.status()).toBe(404);
    expect(await response.text()).not.toContain("Laptop pengguna dua");
  });
});

test("GET /api/v1/pengguna sebagai admin mengembalikan 200", async ({
  browser,
}) => {
  const context = await browser.newContext({
    baseURL: "http://127.0.0.1:3100",
    storageState: "playwright/.auth/admin.json",
  });

  try {
    const response = await context.request.get("/api/v1/pengguna");
    expect(response.status()).toBe(200);
  } finally {
    await context.close();
  }
});
