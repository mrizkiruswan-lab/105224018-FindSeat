import { randomBytes } from "node:crypto";
import { describe, expect, it } from "vitest";
import {
  decryptSensitiveData,
  decryptSensitiveDataWithKeyId,
  encryptSensitiveData,
  encryptSensitiveDataWithKeyId,
  type NamedEncryptionKey,
} from "../lib/security/encryption";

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

  it("3. payload yang dimodifikasi ditolak", () => {
    const payload = JSON.parse(encryptSensitiveData("kursi A-12", key));
    payload.ciphertext =
      (payload.ciphertext[0] === "A" ? "B" : "A") +
      payload.ciphertext.slice(1);
    expect(() =>
      decryptSensitiveData(JSON.stringify(payload), key),
    ).toThrow(/gagal didekripsi|tidak valid/);
  });

  it("4. kunci yang salah ditolak", () => {
    const encrypted = encryptSensitiveData("data sintetis", key);
    expect(() =>
      decryptSensitiveData(encrypted, randomBytes(32)),
    ).toThrow(/gagal didekripsi/);
  });

  it("5. panjang kunci yang salah ditolak", () => {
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
    const payload = JSON.parse(encryptSensitiveData("data sintetis", key));
    payload.tag =
      (payload.tag[0] === "A" ? "B" : "A") + payload.tag.slice(1);
    expect(() =>
      decryptSensitiveData(JSON.stringify(payload), key),
    ).toThrow(/gagal didekripsi|tidak valid/);
  });
});

describe("AES-GCM key versioning", () => {
  const oldKey: NamedEncryptionKey = {
    keyId: "aes-v1",
    status: "retired",
    key,
  };
  const newKey: NamedEncryptionKey = {
    keyId: "aes-v2",
    status: "active",
    key: randomBytes(32),
  };

  it("mengenkripsi dengan active key dan key ID", () => {
    const result = encryptSensitiveDataWithKeyId("catatan sintetis", [
      oldKey,
      newKey,
    ]);
    expect(result.keyId).toBe("aes-v2");
    expect(() =>
      decryptSensitiveDataWithKeyId(result.ciphertext, [oldKey, newKey]),
    ).not.toThrow();
  });

  it("data lama tetap dapat didekripsi dengan retired key", () => {
    const ciphertext = encryptSensitiveData("data lama", oldKey.key);
    const payload = JSON.parse(ciphertext);
    payload.keyId = "aes-v1";
    expect(() =>
      decryptSensitiveDataWithKeyId(JSON.stringify(payload), [oldKey]),
    ).not.toThrow();
  });

  it("key ID tidak ditemukan ditolak", () => {
    const result = encryptSensitiveDataWithKeyId("data sintetis", [newKey]);
    const payload = JSON.parse(result.ciphertext);
    payload.keyId = "aes-tidak-ada";
    expect(() =>
      decryptSensitiveDataWithKeyId(JSON.stringify(payload), [newKey]),
    ).toThrow(/tidak ditemukan/);
  });

  it("revoked key ditolak", () => {
    const revoked: NamedEncryptionKey = {
      keyId: "aes-v0",
      status: "revoked",
      key: randomBytes(32),
    };
    const ciphertext = encryptSensitiveData("data sintetis", revoked.key);
    const payload = JSON.parse(ciphertext);
    payload.keyId = revoked.keyId;
    expect(() =>
      decryptSensitiveDataWithKeyId(JSON.stringify(payload), [revoked]),
    ).toThrow(/dicabut/);
  });

  it("ciphertext AES-GCM dimodifikasi ditolak", () => {
    const result = encryptSensitiveDataWithKeyId("data sintetis", [newKey]);
    const payload = JSON.parse(result.ciphertext);
    payload.ciphertext =
      (payload.ciphertext[0] === "A" ? "B" : "A") +
      payload.ciphertext.slice(1);
    expect(() =>
      decryptSensitiveDataWithKeyId(JSON.stringify(payload), [newKey]),
    ).toThrow(/gagal didekripsi|tidak valid/);
  });
});
