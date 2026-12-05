
import { describe, expect, it } from "vitest";
import { hashPassword, verifyPassword } from "../lib/auth/password";

describe("Password hashing dengan Argon2id", () => {
  it("menghasilkan hash yang berbeda dari password asli", async () => {
    const password = "FindSeatDemo2026!";
    const hash = await hashPassword(password);

    expect(hash).not.toBe(password);
    expect(hash.startsWith("$argon2id$")).toBe(true);
  });

  it("menerima password yang benar", async () => {
    const password = "FindSeatDemo2026!";
    const hash = await hashPassword(password);

    expect(await verifyPassword(password, hash)).toBe(true);
  });

  it("menolak password yang salah", async () => {
    const hash = await hashPassword("FindSeatDemo2026!");

    expect(await verifyPassword("PasswordSalah123!", hash)).toBe(false);
  });
});
