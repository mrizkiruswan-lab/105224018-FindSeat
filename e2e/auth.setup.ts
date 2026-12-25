import { mkdirSync } from "node:fs";
import { test as setup, expect } from "@playwright/test";

const password = process.env.SANDI_UJI;

if (!password) {
  throw new Error("SANDI_UJI harus diatur untuk pengujian E2E.");
}

const authDirectory = "playwright/.auth";
mkdirSync(authDirectory, { recursive: true });

const accounts = [
  { key: "pengguna1", email: "pengguna1@uji.local" },
  { key: "pengguna2", email: "pengguna2@uji.local" },
  { key: "admin", email: "admin@uji.local" },
] as const;

for (const account of accounts) {
  setup(`authenticate ${account.key}`, async ({ page }) => {
    await page.goto("/masuk");
    await page.getByLabel("Email").fill(account.email);
    await page.getByLabel("Kata sandi").fill(password);
    await page.getByRole("button", { name: "Masuk" }).click();

    await expect(page).toHaveURL(/\/dasbor$/);
    await expect(
      page.getByRole("heading", { name: "Dasbor" }),
    ).toBeVisible();
    await page.context().storageState({
      path: `${authDirectory}/${account.key}.json`,
    });
  });
}
