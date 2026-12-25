import { createPrivateKey, createPublicKey } from "node:crypto";
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
import { canonicalizeCheckInPayload } from "@/lib/crypto/canonicalization";
import {
  generateEd25519KeyPair,
  signCanonicalPayload,
  verifyCanonicalPayload,
  type SigningKey,
} from "@/lib/crypto/signing";
import { revokeKey } from "@/lib/crypto/key-management";

function testSigningKey(keyId = "test-signing-v1"): SigningKey {
  const pair = generateEd25519KeyPair(keyId);
  return {
    keyId,
    status: "active",
    privateKey: createPrivateKey(pair.privateKeyPem),
    publicKey: createPublicKey(pair.publicKeyPem),
  };
}

function validPayload(checkInId = 101) {
  return canonicalizeCheckInPayload({
    checkInId,
    userId: "synthetic-user",
    seatId: 12,
    venueId: 3,
    checkedInAt: "2026-12-25T10:00:00.000Z",
  });
}

describe("Ed25519 CheckIn receipts", () => {
  it("1. CheckIn valid berhasil ditandatangani", () => {
    const key = testSigningKey();
    const result = signCanonicalPayload(validPayload(), key);
    expect(result.signature).toMatch(/^[A-Za-z0-9_-]+$/);
    expect(result.keyId).toBe("test-signing-v1");
  });

  it("2. tanda tangan terverifikasi dengan payload yang sama", () => {
    const key = testSigningKey();
    const payload = validPayload();
    const result = signCanonicalPayload(payload, key);
    expect(
      verifyCanonicalPayload(payload, result.signature, key.publicKey),
    ).toBe(true);
  });

  it("3. public key yang sesuai mengembalikan valid", () => {
    const signer = testSigningKey("signer-a");
    const payload = validPayload();
    const result = signCanonicalPayload(payload, signer);
    expect(
      verifyCanonicalPayload(payload, result.signature, signer.publicKey),
    ).toBe(true);
  });

  it("4. payload CheckIn lain tetap dapat ditandatangani", () => {
    const key = testSigningKey();
    const payload = validPayload(102);
    const result = signCanonicalPayload(payload, key);
    expect(
      verifyCanonicalPayload(payload, result.signature, key.publicKey),
    ).toBe(true);
  });

  it("5. payload dimodifikasi ditolak", () => {
    const key = testSigningKey();
    const payload = validPayload();
    const result = signCanonicalPayload(payload, key);
    const modified = payload.replace('"checkInId":101', '"checkInId":999');
    expect(
      verifyCanonicalPayload(modified, result.signature, key.publicKey),
    ).toBe(false);
  });

  it("6. public key salah ditolak", () => {
    const signer = testSigningKey("signer-a");
    const other = testSigningKey("signer-b");
    const payload = validPayload();
    const result = signCanonicalPayload(payload, signer);
    expect(
      verifyCanonicalPayload(payload, result.signature, other.publicKey),
    ).toBe(false);
  });

  it("7. kunci dicabut tidak dapat menandatangani", () => {
    const key = testSigningKey();
    const revoked = revokeKey(
      {
        keyId: key.keyId,
        algorithm: "Ed25519",
        version: 1,
        purpose: "signing",
        status: "active",
        createdAt: "2026-12-25T10:00:00.000Z",
      },
      "uji pencabutan",
    );
    const revokedSigningKey = { ...key, status: revoked.status };
    expect(() =>
      signCanonicalPayload(validPayload(), revokedSigningKey),
    ).toThrow(/tidak aktif/);
  });
});
