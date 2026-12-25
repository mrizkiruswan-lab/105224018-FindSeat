
import argon2 from "argon2";
import { describe, expect, it } from "vitest";
import { hashPassword, verifyPassword } from "../lib/auth/password";

describe("Password hashing dengan scrypt", () => {
  it("menghasilkan hash yang berbeda dari password asli", async () => {
    const password = "FindSeatDemo2026!";
    const hash = await hashPassword(password);

    expect(hash).not.toBe(password);
    expect(hash).toMatch(/^[\da-f]{32}:[\da-f]{128}$/i);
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

  it("tetap memverifikasi hash Argon2id akun lama", async () => {
    const password = "FindSeatDemo2026!";
    const legacyHash = await argon2.hash(password, {
      type: argon2.argon2id,
      memoryCost: 19456,
      timeCost: 2,
      parallelism: 1,
    });

    expect(await verifyPassword(password, legacyHash)).toBe(true);
    expect(await verifyPassword("PasswordSalah123!", legacyHash)).toBe(false);
  });

  it("menolak format hash yang tidak valid", async () => {
    expect(await verifyPassword("FindSeatDemo2026!", "invalid")).toBe(false);
  });
});
