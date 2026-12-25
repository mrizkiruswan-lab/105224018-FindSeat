import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";

const ALGORITHM = "aes-256-gcm" as const;
const KEY_LENGTH = 32;
const IV_LENGTH = 12;
const TAG_LENGTH = 16;
const AAD = Buffer.from("findseat:sensitive-data:v1", "utf8");
const MAX_PLAINTEXT_LENGTH = 1_000_000;
let ephemeralDevelopmentKey: Buffer | null = null;

type Payload = {
  version: 1;
  algorithm: typeof ALGORITHM;
  keyId?: string;
  iv: string;
  ciphertext: string;
  tag: string;
};

export type NamedEncryptionKey = {
  keyId: string;
  status: "active" | "retired" | "revoked";
  key: Buffer;
};

function assertKey(key: Buffer): void {
  if (!Buffer.isBuffer(key) || key.length !== KEY_LENGTH) {
    throw new Error("Kunci AES-256 harus berupa Buffer tepat 32 byte.");
  }
}

function decodeBase64Url(value: string): Buffer {
  if (!/^[A-Za-z0-9_-]*$/.test(value)) {
    throw new Error("Format payload terenkripsi tidak valid.");
  }

  const decoded = Buffer.from(value, "base64url");
  if (decoded.toString("base64url") !== value) {
    throw new Error("Format payload terenkripsi tidak valid.");
  }
  return decoded;
}

export function getFindSeatEncryptionKey(): Buffer {
  const encoded = process.env.FINDSEAT_ENCRYPTION_KEY;
  if (!encoded) {
    throw new Error("FINDSEAT_ENCRYPTION_KEY belum diatur.");
  }

  const key = Buffer.from(encoded, "base64");
  if (key.length !== KEY_LENGTH || key.toString("base64") !== encoded) {
    throw new Error(
      "FINDSEAT_ENCRYPTION_KEY harus berupa base64 dari tepat 32 byte.",
    );
  }
  return key;
}

export function encryptSensitiveData(
  plaintext: string,
  key: Buffer = getFindSeatEncryptionKey(),
): string {
  assertKey(key);
  if (typeof plaintext !== "string") {
    throw new Error("Data yang akan dienkripsi harus berupa string.");
  }
  if (Buffer.byteLength(plaintext, "utf8") > MAX_PLAINTEXT_LENGTH) {
    throw new Error("Ukuran data melebihi batas maksimum 1 MB.");
  }

  const iv = randomBytes(IV_LENGTH);
  const cipher = createCipheriv(ALGORITHM, key, iv);
  cipher.setAAD(AAD);
  const ciphertext = Buffer.concat([
    cipher.update(plaintext, "utf8"),
    cipher.final(),
  ]);

  const payload: Payload = {
    version: 1,
    algorithm: ALGORITHM,
    iv: iv.toString("base64url"),
    ciphertext: ciphertext.toString("base64url"),
    tag: cipher.getAuthTag().toString("base64url"),
  };
  return JSON.stringify(payload);
}

export function decryptSensitiveData(
  serialized: string,
  key: Buffer = getFindSeatEncryptionKey(),
): string {
  assertKey(key);
  if (typeof serialized !== "string") {
    throw new Error("Payload terenkripsi harus berupa string.");
  }
  if (Buffer.byteLength(serialized, "utf8") > MAX_PLAINTEXT_LENGTH * 2) {
    throw new Error("Ukuran payload terenkripsi melebihi batas.");
  }

  let raw: unknown;
  try {
    raw = JSON.parse(serialized);
  } catch {
    throw new Error("Payload terenkripsi bukan JSON yang valid.");
  }

  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    throw new Error("Struktur payload tidak valid.");
  }
  const p = raw as Record<string, unknown>;
  if (
    p.version !== 1 ||
    p.algorithm !== ALGORITHM ||
    typeof p.iv !== "string" ||
    typeof p.ciphertext !== "string" ||
    typeof p.tag !== "string"
  ) {
    throw new Error("Versi atau struktur payload terenkripsi tidak didukung.");
  }

  const iv = decodeBase64Url(p.iv);
  const ciphertext = decodeBase64Url(p.ciphertext);
  const tag = decodeBase64Url(p.tag);
  if (iv.length !== IV_LENGTH || tag.length !== TAG_LENGTH) {
    throw new Error("Panjang IV atau authentication tag tidak valid.");
  }

  try {
    const decipher = createDecipheriv(ALGORITHM, key, iv);
    decipher.setAAD(AAD);
    decipher.setAuthTag(tag);
    return Buffer.concat([
      decipher.update(ciphertext),
      decipher.final(),
    ]).toString("utf8");
  } catch {
    throw new Error(
      "Data gagal didekripsi: autentikasi gagal atau kunci salah.",
    );
  }
}

export function parseEncryptionKeyRing(): NamedEncryptionKey[] {
  const serialized = process.env.FINDSEAT_ENCRYPTION_KEYS;
  if (serialized) {
    const raw = JSON.parse(serialized) as unknown;
    if (!Array.isArray(raw)) {
      throw new Error("Format key ring enkripsi tidak valid.");
    }

    return raw.map((entry) => {
      if (
        !entry ||
        typeof entry !== "object" ||
        typeof (entry as Record<string, unknown>).keyId !== "string" ||
        typeof (entry as Record<string, unknown>).key !== "string" ||
        typeof (entry as Record<string, unknown>).status !== "string"
      ) {
        throw new Error("Format key ring enkripsi tidak valid.");
      }

      const value = entry as Record<string, unknown>;
      const status = value.status;
      if (status !== "active" && status !== "retired" && status !== "revoked") {
        throw new Error("Status kunci enkripsi tidak valid.");
      }

      const key = Buffer.from(value.key as string, "base64");
      assertKey(key);
      if (key.toString("base64") !== value.key) {
        throw new Error("Format kunci enkripsi tidak valid.");
      }
      return {
        keyId: value.keyId as string,
        status,
        key,
      };
    });
  }

  if (process.env.NODE_ENV === "production") {
    const defaultKey = getFindSeatEncryptionKey();
    return [{ keyId: "aes-v1", status: "active", key: defaultKey }];
  }

  if (!ephemeralDevelopmentKey) {
    ephemeralDevelopmentKey = randomBytes(KEY_LENGTH);
  }
  return [
    {
      keyId: "aes-dev-v1",
      status: "active",
      key: ephemeralDevelopmentKey,
    },
  ];
}

export function getActiveEncryptionKey(
  ring: NamedEncryptionKey[] = parseEncryptionKeyRing(),
): NamedEncryptionKey {
  const active = ring.find((entry) => entry.status === "active");
  if (!active) {
    throw new Error("Kunci enkripsi aktif tidak tersedia.");
  }
  return active;
}

export function encryptSensitiveDataWithKeyId(
  plaintext: string,
  ring: NamedEncryptionKey[] = parseEncryptionKeyRing(),
): { ciphertext: string; keyId: string } {
  const active = getActiveEncryptionKey(ring);
  const encrypted = encryptSensitiveData(plaintext, active.key);
  const payload = JSON.parse(encrypted) as Payload;
  payload.keyId = active.keyId;
  return { ciphertext: JSON.stringify(payload), keyId: active.keyId };
}

export function decryptSensitiveDataWithKeyId(
  serialized: string,
  ring: NamedEncryptionKey[] = parseEncryptionKeyRing(),
): string {
  const raw = JSON.parse(serialized) as Payload;
  if (!raw.keyId) {
    throw new Error("Key ID payload terenkripsi tidak tersedia.");
  }
  const record = ring.find((entry) => entry.keyId === raw.keyId);
  if (!record) {
    throw new Error("Key ID tidak ditemukan.");
  }
  if (record.status === "revoked") {
    throw new Error("Kunci enkripsi telah dicabut.");
  }
  return decryptSensitiveData(serialized, record.key);
}
