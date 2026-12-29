"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  finishCheckOut,
  returnFromTemporaryLeave,
  startTemporaryLeave,
} from "@/app/check-in/[checkInId]/actions";

type CheckInStatusControlsProps = {
  checkInId: number;
  isAdmin: boolean;
  isCheckedOut: boolean;
  leaveExpiresAt: string | null;
  autoRejected?: boolean;
};

function formatRemaining(ms: number): string {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

export default function CheckInStatusControls({
  checkInId,
  isAdmin,
  isCheckedOut,
  leaveExpiresAt,
  autoRejected = false,
}: CheckInStatusControlsProps) {
  const router = useRouter();
  const [isPending, setIsPending] = useState(false);
  const [message, setMessage] = useState(
    autoRejected
      ? "QR code ditolak karena batas waktu meninggalkan kursi (1 jam) telah terlampaui. Kursi dikembalikan menjadi tersedia."
      : "",
  );
  const [isError, setIsError] = useState(autoRejected);
  const [nowMs, setNowMs] = useState(() => Date.now());

  const isOnLeave = Boolean(!isCheckedOut && leaveExpiresAt);
  const expiresMs = leaveExpiresAt ? new Date(leaveExpiresAt).getTime() : 0;
  const remainingMs = isOnLeave ? expiresMs - nowMs : 0;
  const isExpired = isOnLeave && remainingMs <= 0;

  useEffect(() => {
    if (!isOnLeave) return;
    const timer = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isOnLeave]);

  async function handleStartLeave() {
    setIsPending(true);
    setMessage("");
    setIsError(false);
    try {
      const result = await startTemporaryLeave(checkInId);
      setMessage(result.message);
      setIsError(!result.success);
      if (result.success) {
        setNowMs(Date.now());
        router.refresh();
      }
    } catch {
      setMessage("Terjadi kesalahan saat menandai pergi sementara.");
      setIsError(true);
    } finally {
      setIsPending(false);
    }
  }

  async function handleReturn() {
    setIsPending(true);
    setMessage("");
    setIsError(false);
    try {
      const result = await returnFromTemporaryLeave(checkInId);
      setMessage(result.message);
      setIsError(!result.success);
      router.refresh();
    } catch {
      setMessage("Terjadi kesalahan saat memverifikasi kembalinya kursi.");
      setIsError(true);
    } finally {
      setIsPending(false);
    }
  }

  async function handleFinishCheckOut() {
    setIsPending(true);
    setMessage("");
    setIsError(false);
    try {
      const result = await finishCheckOut(checkInId);
      setMessage(result.message);
      setIsError(!result.success);
      if (result.success) {
        router.refresh();
      }
    } catch {
      setMessage("Terjadi kesalahan saat check-out.");
      setIsError(true);
    } finally {
      setIsPending(false);
    }
  }

  return (
    <div className="rounded-3xl border border-[#e4e4e4] bg-white p-6">
      <h2 className="text-lg font-bold text-[#1a1a1a]">
        Kontrol Pengawas &amp; Temporary Leave
      </h2>

      {isOnLeave && !isExpired && (
        <div className="mt-4 rounded-xl border border-amber-300 bg-amber-50 p-4 text-amber-900">
          <p className="text-xs font-bold uppercase tracking-wide">
            Kursi sedang ditinggalkan sementara
          </p>
          <p className="mt-1 text-2xl font-bold tabular-nums">
            Sisa waktu: {formatRemaining(remainingMs)}
          </p>
          <p className="mt-1 text-xs">
            Batas kembali:{" "}
            {new Date(leaveExpiresAt!).toLocaleString("id-ID", {
              timeZone: "Asia/Jakarta",
              dateStyle: "medium",
              timeStyle: "short",
            })}{" "}
            WIB (maksimal 1 jam)
          </p>
        </div>
      )}

      {(isExpired || autoRejected) && (
        <div
          role="alert"
          className="mt-4 rounded-xl border border-red-300 bg-red-50 p-4 text-red-800"
        >
          <p className="text-sm font-bold">
            QR Code Ditolak: Batas Waktu 1 Jam Terlampaui
          </p>
          <p className="mt-1 text-xs leading-5">
            Waktu meninggalkan kursi sudah melewati batas maksimal 1 jam.
            Kursi otomatis dikembalikan menjadi tersedia untuk pengguna lain.
          </p>
        </div>
      )}

      {!isCheckedOut && isAdmin && (
        <div className="mt-5 flex flex-col gap-3 sm:flex-row">
          {!isOnLeave ? (
            <>
              <button
                type="button"
                onClick={handleStartLeave}
                disabled={isPending}
                className="inline-flex min-h-11 flex-1 items-center justify-center rounded-xl bg-amber-500 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-amber-600 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isPending
                  ? "Memproses…"
                  : "Check-out Sementara (Maks. 1 Jam)"}
              </button>

              <button
                type="button"
                onClick={handleFinishCheckOut}
                disabled={isPending}
                className="inline-flex min-h-11 items-center justify-center rounded-xl border border-red-300 bg-white px-4 py-2.5 text-sm font-semibold text-red-700 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
              >
                Selesai Check-out
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={handleReturn}
              disabled={isPending}
              className={`inline-flex min-h-11 flex-1 items-center justify-center rounded-full px-5 py-2.5 text-sm font-bold transition disabled:cursor-not-allowed disabled:opacity-60 ${
                isExpired
                  ? "bg-red-600 text-white hover:bg-red-700"
                  : "bg-[#c6ef2e] text-[#1a1a1a] hover:bg-[#b5dd22]"
              }`}
            >
              {isPending
                ? "Memverifikasi…"
                : isExpired
                  ? "Konfirmasi Penolakan & Bebaskan Kursi"
                  : "Scan Masuk Kembali (Aktifkan Kursi)"}
            </button>
          )}
        </div>
      )}

      {!isCheckedOut && !isAdmin && (
        <p className="mt-4 rounded-xl bg-[#f7faf8] p-3 text-sm text-[#61736d]">
          Tunjukkan QR code ini kepada <strong>Admin / Pengawas</strong> untuk
          melakukan check-out sementara, masuk kembali, atau selesai check-out.
        </p>
      )}

      {isCheckedOut && !autoRejected && (
        <p className="mt-3 text-sm text-[#61736d]">
          Sesi check-in ini sudah selesai. Kursi telah kembali tersedia.
        </p>
      )}

      {message && (
        <p
          role="status"
          className={`mt-4 rounded-xl p-3 text-sm ${
            isError
              ? "bg-red-50 text-red-700"
              : "bg-emerald-50 text-emerald-800"
          }`}
        >
          {message}
        </p>
      )}
    </div>
  );
}
