import "server-only";
import { canonicalizeCheckInPayload } from "./canonicalization";
import { signCanonicalPayload } from "./signing";
import { encryptSensitiveDataWithKeyId } from "@/lib/security/encryption";

export type CheckInReceiptInput = {
  checkInId: number;
  userId: string;
  seatId: number;
  venueId: number;
  checkedInAt: Date;
  personalData: {
    name: string;
    email: string;
  };
};

export function protectCheckInReceipt(input: CheckInReceiptInput) {
  const canonicalPayload = canonicalizeCheckInPayload({
    checkInId: input.checkInId,
    userId: input.userId,
    seatId: input.seatId,
    venueId: input.venueId,
    checkedInAt: input.checkedInAt.toISOString(),
  });

  const signed = signCanonicalPayload(canonicalPayload);
  const encrypted = encryptSensitiveDataWithKeyId(
    JSON.stringify(input.personalData),
  );

  return {
    signedPayload: canonicalPayload,
    signature: signed.signature,
    signingKeyId: signed.keyId,
    encryptedPersonalData: encrypted.ciphertext,
    encryptionKeyId: encrypted.keyId,
  };
}
