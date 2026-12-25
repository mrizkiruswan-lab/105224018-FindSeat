import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { problemResponse } from "@/lib/api/problem-details";
import { checkInIdSchema } from "@/lib/validations/check-in";
import { verifyCanonicalPayload, getSigningKey } from "@/lib/crypto/signing";

type Context = { params: Promise<{ checkInId: string }> };

export async function GET(request: Request, { params }: Context) {
  const session = await auth();
  const instance = new URL(request.url).pathname;

  if (!session?.user?.id) {
    return problemResponse({
      title: "Unauthorized",
      status: 401,
      detail: "Login diperlukan untuk memverifikasi bukti CheckIn.",
      instance,
    });
  }

  const { checkInId } = await params;
  const parsed = checkInIdSchema.safeParse(checkInId);
  if (!parsed.success) {
    return problemResponse({
      title: "Bad Request",
      status: 400,
      detail: "ID CheckIn tidak valid.",
      instance,
    });
  }

  const where =
    session.user.role === "ADMIN"
      ? { id: parsed.data }
      : { id: parsed.data, userId: session.user.id };

  const checkIn = await prisma.checkIn.findFirst({ where });
  if (!checkIn || !checkIn.signedPayload || !checkIn.signature) {
    return problemResponse({
      title: "Not Found",
      status: 404,
      detail: "Bukti tanda tangan CheckIn tidak ditemukan.",
      instance,
    });
  }

  let valid = false;
  try {
    const key = getSigningKey();
    if (checkIn.signingKeyId === key.keyId) {
      valid = verifyCanonicalPayload(
        checkIn.signedPayload,
        checkIn.signature,
        key.publicKey,
      );
    }
  } catch {
    valid = false;
  }

  return Response.json({
    valid,
    keyId: checkIn.signingKeyId,
    algorithm: "Ed25519",
  });
}
