import "server-only";
import { generateEd25519KeyPair } from "./signing";
import { randomBytes } from "node:crypto";

export type CryptoKeyRecord = {
  keyId: string;
  algorithm: "Ed25519" | "aes-256-gcm";
  version: number;
  purpose: "signing" | "encryption";
  status: "active" | "retired" | "revoked";
  createdAt: string;
  revokedAt?: string;
  revokeReason?: string;
};

export function createSigningKeyRecord(keyId: string): CryptoKeyRecord {
  generateEd25519KeyPair(keyId);
  return {
    keyId,
    algorithm: "Ed25519",
    version: 1,
    purpose: "signing",
    status: "active",
    createdAt: new Date().toISOString(),
  };
}

export function generateAesKeyBase64(): string {
  return randomBytes(32).toString("base64");
}

export function revokeKey(
  record: CryptoKeyRecord,
  reason: string,
): CryptoKeyRecord {
  return {
    ...record,
    status: "revoked",
    revokedAt: new Date().toISOString(),
    revokeReason: reason,
  };
}
