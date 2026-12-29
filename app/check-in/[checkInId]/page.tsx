import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth/authorization";
import { checkInIdSchema } from "@/lib/validations/check-in";
import { getSigningKey, verifyCanonicalPayload } from "@/lib/crypto/signing";
import CheckInQRCode from "@/components/CheckInQRCode";
import CheckInStatusControls from "@/components/CheckInStatusControls";
import BackButton from "@/components/BackButton";

export const instant = false;

type CheckInReceiptPageProps = {
  params: Promise<{ checkInId: string }>;
};

export default async function CheckInReceiptPage({
  params,
}: CheckInReceiptPageProps) {
  await connection();

  const sessionUser = await requireAuth();
  const { checkInId } = await params;
  const parsed = checkInIdSchema.safeParse(checkInId);

  if (!parsed.success) {
    notFound();
  }

  const where =
    sessionUser.role === "ADMIN"
      ? { id: parsed.data }
      : { id: parsed.data, userId: sessionUser.id };

  const checkIn = await prisma.checkIn.findFirst({
    where,
    select: {
      id: true,
      seatId: true,
      checkedInAt: true,
      checkedOutAt: true,
      leftAt: true,
      leaveExpiresAt: true,
      signedPayload: true,
      signature: true,
      signingKeyId: true,
      seat: {
        select: {
          number: true,
          status: true,
          venue: {
            select: {
              name: true,
              slug: true,
              location: true,
            },
          },
        },
      },
    },
  });

  if (!checkIn) {
    notFound();
  }

  // Otomatis tolak QR dan bebaskan kursi jika batas temporary leave 1 jam terlampaui.
  let isCheckedOut = Boolean(checkIn.checkedOutAt);
  let leaveExpiresAt = checkIn.leaveExpiresAt;
  let autoRejected = false;

  if (!isCheckedOut && checkIn.leftAt && leaveExpiresAt) {
    const now = new Date();
    if (now.getTime() > leaveExpiresAt.getTime()) {
      await prisma.$transaction([
        prisma.checkIn.update({
          where: { id: checkIn.id },
          data: { checkedOutAt: now },
        }),
        prisma.seat.update({
          where: { id: checkIn.seatId },
          data: { status: "tersedia" },
        }),
      ]);
      isCheckedOut = true;
      leaveExpiresAt = null;
      autoRejected = true;
    }
  }

  let signatureValid = false;
  if (checkIn.signedPayload && checkIn.signature && checkIn.signingKeyId) {
    try {
      const key = getSigningKey();
      if (checkIn.signingKeyId === key.keyId) {
        signatureValid = verifyCanonicalPayload(
          checkIn.signedPayload,
          checkIn.signature,
          key.publicKey,
        );
      }
    } catch {
      signatureValid = false;
    }
  }

  const formattedCheckIn = checkIn.checkedInAt.toLocaleString("id-ID", {
    timeZone: "Asia/Jakarta",
    dateStyle: "long",
    timeStyle: "short",
  });

  const isOnLeave = !isCheckedOut && Boolean(leaveExpiresAt);
  const statusLabel = isCheckedOut
    ? autoRejected
      ? "Ditolak (Lewat 1 Jam)"
      : "Selesai"
    : isOnLeave
      ? "Ditinggalkan Sementara"
      : "Aktif";
  const statusStyle = isCheckedOut
    ? autoRejected
      ? "bg-red-100 text-red-800"
      : "bg-slate-100 text-slate-700"
    : isOnLeave
      ? "bg-amber-100 text-amber-800"
      : "bg-[#e5f4ed] text-[#0b5b49]";

  return (
    <section className="mx-auto max-w-2xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-6">
        <BackButton
          href={`/tempat/${checkIn.seat.venue.slug}`}
          label={`Kembali ke ${checkIn.seat.venue.name}`}
        />
      </div>

      <p className="text-xs font-bold uppercase tracking-wider text-[#5f5f5f]">
        Bukti Check-in
      </p>

      <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#1a1a1a]">
        Check-in #{checkIn.id}
      </h1>

      <p className="mt-2 text-[#5f5f5f]">
        {checkIn.seat.venue.name} · {checkIn.seat.venue.location}
      </p>

      <div className="mt-6 rounded-3xl border border-[#e4e4e4] bg-white p-6">
        <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wide text-[#61736d]">
              Nomor Kursi
            </dt>
            <dd className="mt-1 text-2xl font-bold text-[#163b32]">
              {String(checkIn.seat.number).padStart(2, "0")}
            </dd>
          </div>

          <div>
            <dt className="text-xs font-semibold uppercase tracking-wide text-[#61736d]">
              Status Check-in
            </dt>
            <dd className="mt-1">
              <span
                className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${statusStyle}`}
              >
                {statusLabel}
              </span>
            </dd>
          </div>

          <div>
            <dt className="text-xs font-semibold uppercase tracking-wide text-[#61736d]">
              Waktu Check-in
            </dt>
            <dd className="mt-1 text-sm font-medium text-[#163b32]">
              {formattedCheckIn} WIB
            </dd>
          </div>

          <div>
            <dt className="text-xs font-semibold uppercase tracking-wide text-[#61736d]">
              Verifikasi Ed25519
            </dt>
            <dd className="mt-1">
              <span
                className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                  signatureValid
                    ? "bg-emerald-100 text-emerald-800"
                    : "bg-red-100 text-red-800"
                }`}
              >
                {signatureValid ? "Valid" : "Tidak terverifikasi"}
              </span>
            </dd>
          </div>
        </dl>
      </div>

      <div className="mt-6">
        <CheckInStatusControls
          checkInId={checkIn.id}
          isAdmin={sessionUser.role === "ADMIN"}
          isCheckedOut={isCheckedOut}
          leaveExpiresAt={leaveExpiresAt ? leaveExpiresAt.toISOString() : null}
          autoRejected={autoRejected}
        />
      </div>

      <div className="mt-6">
        <CheckInQRCode
          checkInId={checkIn.id}
          seatNumber={checkIn.seat.number}
          venueName={checkIn.seat.venue.name}
          checkedInAt={checkIn.checkedInAt.toISOString()}
        />
      </div>

      <div className="mt-6">
        <Link
          href={`/tempat/${checkIn.seat.venue.slug}`}
          className="inline-flex min-h-11 items-center rounded-xl border border-[#dce8e2] bg-white px-5 py-2.5 text-sm font-semibold text-[#163b32] transition hover:bg-[#f7faf8]"
        >
          ← Kembali ke denah {checkIn.seat.venue.name}
        </Link>
      </div>
    </section>
  );
}
