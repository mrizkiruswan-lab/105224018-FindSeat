import { randomUUID } from "node:crypto";
import { expect, test } from "@playwright/test";

test.use({ storageState: "playwright/.auth/pengguna1.json" });

test("membuat item melalui formulir dan menampilkannya di katalog", async ({
  page,
}) => {
  const judul = `Item E2E ${randomUUID()}`;

  await page.goto("/item/baru");
  await page.getByLabel("Judul item").fill(judul);
  await page.getByLabel("Kategori").selectOption("Elektronik");
  await page.getByRole("button", { name: "Buat item" }).click();

  await expect(page.getByRole("status")).toHaveText(
    "Item berhasil dibuat.",
  );
  await page.goto("/dasbor");
  const item = page.getByRole("listitem").filter({ hasText: judul });
  await expect(item.getByText(judul, { exact: true })).toBeVisible();
  await expect(
    item.getByText("Elektronik", { exact: true }),
  ).toBeVisible();
});
