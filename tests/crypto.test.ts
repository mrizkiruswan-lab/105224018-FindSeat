import { randomBytes } from "node:crypto";
import { describe, expect, it } from "vitest";
import { decryptSensitiveData, encryptSensitiveData } from "../lib/security/encryption";

const key = randomBytes(32);

describe("Sensitive data encryption", () => {
  it("1. round-trip data sintetis", () => {
    const original = JSON.stringify({
      userId: "demo-001",
      seatId: "A-12",
      note: "data sintetis",
    });
    const encrypted = encryptSensitiveData(original, key);
    expect(encrypted).not.toBe(original);
    expect(decryptSensitiveData(encrypted, key)).toBe(original);
  });

  it("2. setiap enkripsi memakai IV acak baru", () => {
    const a = JSON.parse(encryptSensitiveData("catatan sintetis", key));
    const b = JSON.parse(encryptSensitiveData("catatan sintetis", key));
    expect(a.iv).not.toBe(b.iv);
    expect(a.ciphertext).not.toBe(b.ciphertext);
  });

  it("3. payload yang dimodifikasi ditolak (uji negatif)", () => {
    const p = JSON.parse(encryptSensitiveData("kursi A-12", key));
    p.ciphertext =
      (p.ciphertext[0] === "A" ? "B" : "A") + p.ciphertext.slice(1);
    expect(() => decryptSensitiveData(JSON.stringify(p), key)).toThrow(
      /gagal didekripsi|tidak valid/,
    );
  });

  it("4. kunci yang salah ditolak", () => {
    const encrypted = encryptSensitiveData("data sintetis", key);
    expect(() =>
      decryptSensitiveData(encrypted, randomBytes(32)),
    ).toThrow(/gagal didekripsi/);
  });

  it("5. panjang kunci yang salah ditolak (uji batas)", () => {
    expect(() => encryptSensitiveData("contoh", randomBytes(16))).toThrow(
      /tepat 32 byte/,
    );
  });

  it("6. JSON payload rusak ditolak", () => {
    expect(() => decryptSensitiveData("{rusak", key)).toThrow(
      /bukan JSON yang valid/,
    );
  });

  it("7. authentication tag yang dimodifikasi ditolak", () => {
    const p = JSON.parse(encryptSensitiveData("data sintetis", key));

    const firstChar = p.tag[0];
    p.tag = (firstChar === "A" ? "B" : "A") + p.tag.slice(1);

    expect(() => decryptSensitiveData(JSON.stringify(p), key)).toThrow(
      /gagal didekripsi|tidak valid/,
    );
  });
});