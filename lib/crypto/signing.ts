import "server-only";
import {
  createPrivateKey,
  createPublicKey,
  sign,
  verify,
  generateKeyPairSync,
  type KeyObject,
} from "node:crypto";

export type SigningKey = {
  keyId: string;
  status: "active" | "retired" | "revoked";
  privateKey: KeyObject;
  publicKey: KeyObject;
};

let ephemeralDevelopmentKey: SigningKey | null = null;

function pemToKeyObject(value: string, type: "public" | "private"): KeyObject {
  if (!value.trim()) {
    throw new Error("Kunci tanda tangan tidak tersedia.");
  }

  return type === "private"
    ? createPrivateKey(value)
    : createPublicKey(value);
}

export function generateEd25519KeyPair(
  keyId: string,
): { keyId: string; privateKeyPem: string; publicKeyPem: string } {
  const { privateKey, publicKey } = generateKeyPairSync("ed25519");
  return {
    keyId,
    privateKeyPem: privateKey.export({ type: "pkcs8", format: "pem" }).toString(),
    publicKeyPem: publicKey.export({ type: "spki", format: "pem" }).toString(),
  };
}

export function getSigningKey(): SigningKey {
  const configuredKeyId = process.env.FINDSEAT_SIGNING_KEY_ID;
  const privatePem = process.env.FINDSEAT_SIGNING_PRIVATE_KEY_PEM;
  const publicPem = process.env.FINDSEAT_SIGNING_PUBLIC_KEY_PEM;

  if (configuredKeyId && privatePem && publicPem) {
    return {
      keyId: configuredKeyId,
      status: "active",
      privateKey: pemToKeyObject(privatePem, "private"),
      publicKey: pemToKeyObject(publicPem, "public"),
    };
  }

  if (process.env.NODE_ENV === "production") {
    throw new Error("Kunci tanda tangan aktif belum dikonfigurasi.");
  }

  if (!ephemeralDevelopmentKey) {
    const pair = generateEd25519KeyPair("dev-signing-v1");
    ephemeralDevelopmentKey = {
      keyId: pair.keyId,
      status: "active",
      privateKey: createPrivateKey(pair.privateKeyPem),
      publicKey: createPublicKey(pair.publicKeyPem),
    };
  }

  return ephemeralDevelopmentKey;
}

export function signCanonicalPayload(
  canonicalPayload: string,
  key: SigningKey = getSigningKey(),
): { signature: string; keyId: string } {
  if (key.status !== "active") {
    throw new Error("Kunci tanda tangan tidak aktif.");
  }

  const signature = sign(null, Buffer.from(canonicalPayload, "utf8"), key.privateKey);
  return {
    signature: signature.toString("base64url"),
    keyId: key.keyId,
  };
}

export function verifyCanonicalPayload(
  canonicalPayload: string,
  signature: string,
  publicKey: KeyObject,
): boolean {
  try {
    return verify(
      null,
      Buffer.from(canonicalPayload, "utf8"),
      publicKey,
      Buffer.from(signature, "base64url"),
    );
  } catch {
    return false;
  }
}
