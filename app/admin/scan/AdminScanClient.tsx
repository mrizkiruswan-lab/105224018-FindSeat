"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

type ActiveCheckIn = {
  id: number;
  seatNumber: number;
  seatStatus: "tersedia" | "digunakan" | "ditinggalkan";
  venueName: string;
  checkedInAt: string;
  leaveExpiresAt: string | null;
};

type AdminScanClientProps = {
  activeCheckIns: ActiveCheckIn[];
};

function extractCheckInId(raw: string): number | null {
  const trimmed = raw.trim();
  if (/^\d+$/.test(trimmed)) {
    const id = Number(trimmed);
    return Number.isSafeInteger(id) && id > 0 ? id : null;
  }

  const match = trimmed.match(/\/check-in\/(\d+)/i);
  if (match?.[1]) {
    const id = Number(match[1]);
    return Number.isSafeInteger(id) && id > 0 ? id : null;
  }

  return null;
}

function formatCountdown(expiresAt: string, nowMs: number): string {
  const diff = new Date(expiresAt).getTime() - nowMs;
  if (diff <= 0) return "Lewat 1 jam";
  const totalSeconds = Math.floor(diff / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

export default function AdminScanClient({
  activeCheckIns,
}: AdminScanClientProps) {
  const router = useRouter();
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [manualInput, setManualInput] = useState("");
  const [error, setError] = useState("");
  const [isScanning, setIsScanning] = useState(false);
  const [nowMs, setNowMs] = useState(() => Date.now());

  const hasTimed = activeCheckIns.some((row) => Boolean(row.leaveExpiresAt));

  useEffect(() => {
    if (!hasTimed) return;
    const timer = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [hasTimed]);

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  function stopCamera() {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setIsScanning(false);
  }

  async function startCameraScan() {
    setError("");
    const BarcodeDetectorCtor = (
      window as unknown as {
        BarcodeDetector?: new (opts: { formats: string[] }) => {
          detect: (src: HTMLVideoElement) => Promise<{ rawValue?: string }[]>;
        };
      }
    ).BarcodeDetector;

    if (!BarcodeDetectorCtor) {
      setError(
        "Browser ini belum mendukung pemindai kamera langsung. Silakan pindai dengan kamera HP atau masukkan ID/URL check-in secara manual.",
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
      });
      streamRef.current = stream;
      setIsScanning(true);

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }

      const detector = new BarcodeDetectorCtor({ formats: ["qr_code"] });

      const loop = async () => {
        if (!streamRef.current || !videoRef.current) return;
        try {
          const codes = await detector.detect(videoRef.current);
          const value = codes[0]?.rawValue;
          if (value) {
            const parsedId = extractCheckInId(value);
            if (parsedId) {
              stopCamera();
              router.push(`/check-in/${parsedId}`);
              return;
            }
            setError("QR code terdeteksi tetapi bukan bukti check-in FindSeat.");
          }
        } catch {
          // Abaikan frame yang gagal diproses.
        }
        window.requestAnimationFrame(loop);
      };

      window.requestAnimationFrame(loop);
    } catch {
      stopCamera();
      setError(
        "Tidak dapat mengakses kamera. Pastikan izin kamera diizinkan atau gunakan input manual di bawah.",
      );
    }
  }

  function handleManualSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const parsedId = extractCheckInId(manualInput);
    if (!parsedId) {
      setError(
        "Masukkan ID angka check-in (contoh: 12) atau URL /check-in/12 yang valid.",
      );
      return;
    }
    router.push(`/check-in/${parsedId}`);
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#5f5f5f]">
            Panel Pengawas
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-[#1a1a1a] sm:text-4xl">
            Scan QR Check-in
          </h1>
          <p className="mt-2 text-[#5f5f5f]">
            Pindai QR code pengunjung untuk menandai check-out sementara (maks.
            1 jam), mengaktifkan kembali kursi, atau menyelesaikan check-out.
          </p>
        </div>

        <nav aria-label="Navigasi admin" className="flex flex-wrap gap-2">
          <Link
            href="/admin/venues"
            className="inline-flex min-h-11 items-center rounded-full border border-[#d0d0d0] bg-white px-5 py-2 text-sm font-bold text-[#1a1a1a] transition hover:border-[#1a1a1a]"
          >
            Venue
          </Link>
          <Link
            href="/admin/seats"
            className="inline-flex min-h-11 items-center rounded-full border border-[#d0d0d0] bg-white px-5 py-2 text-sm font-bold text-[#1a1a1a] transition hover:border-[#1a1a1a]"
          >
            Kursi
          </Link>
          <Link
            href="/admin/scan"
            aria-current="page"
            className="inline-flex min-h-11 items-center rounded-full bg-[#1a1a1a] px-5 py-2 text-sm font-bold text-[#c6ef2e]"
          >
            Scan QR
          </Link>
        </nav>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        <section className="rounded-3xl bg-[#1a1a1a] p-6 text-white sm:p-7 lg:col-span-5">
          <h2 className="text-xl font-bold text-white">
            Pemindai QR Pengawas
          </h2>
          <p className="mt-2 text-sm text-[#d4d4d4]">
            Arahkan kamera ke QR code pengunjung, atau tempel ID/tautan bukti
            check-in.
          </p>

          <div className="mt-5 overflow-hidden rounded-2xl border border-white/15 bg-[#272727]">
            <video
              ref={videoRef}
              muted
              playsInline
              className={`aspect-square w-full object-cover ${
                isScanning ? "block" : "hidden"
              }`}
            />
            {!isScanning && (
              <div className="flex aspect-square flex-col items-center justify-center p-6 text-center">
                <p className="text-sm font-medium text-[#d4d4d4]">
                  Kamera belum aktif.
                </p>
                <button
                  type="button"
                  onClick={startCameraScan}
                  className="btn-3d-lime mt-4 min-h-12 rounded-full bg-[#c6ef2e] px-6 py-3 text-sm font-bold text-[#1a1a1a] hover:bg-[#b5dd22]"
                >
                  Aktifkan Kamera QR
                </button>
              </div>
            )}
          </div>

          {isScanning && (
            <button
              type="button"
              onClick={stopCamera}
              className="mt-4 min-h-11 w-full rounded-full border border-white/30 px-5 py-2 text-sm font-bold text-white transition hover:border-[#c6ef2e] hover:text-[#c6ef2e]"
            >
              Hentikan Kamera
            </button>
          )}

          <form onSubmit={handleManualSubmit} className="mt-6 space-y-3">
            <label
              htmlFor="manual-checkin-id"
              className="block text-sm font-bold text-white"
            >
              Input ID atau URL hasil scan
            </label>
            <input
              id="manual-checkin-id"
              type="text"
              value={manualInput}
              onChange={(event) => setManualInput(event.target.value)}
              placeholder="Contoh: 12 atau /check-in/12"
              className="min-h-12 w-full rounded-full border border-white/25 bg-[#272727] px-5 py-3 text-base text-white placeholder:text-[#a8a8a8] focus:border-[#c6ef2e] focus:outline-none focus:ring-2 focus:ring-[#c6ef2e]/40"
            />
            <button
              type="submit"
              className="btn-3d-lime min-h-12 w-full rounded-full bg-[#c6ef2e] px-6 py-3 text-sm font-bold text-[#1a1a1a] hover:bg-[#b5dd22]"
            >
              Buka Bukti Check-in
            </button>
          </form>

          {error && (
            <p
              role="alert"
              className="mt-4 rounded-2xl border border-red-400/50 bg-red-950/60 p-3 text-sm text-red-200"
            >
              {error}
            </p>
          )}
        </section>

        <section className="rounded-3xl border border-[#e4e4e4] bg-white p-6 sm:p-7 lg:col-span-7">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-xl font-bold text-[#1a1a1a]">
              Check-in Aktif &amp; Ditinggalkan
            </h2>
            <span className="rounded-full bg-[#1a1a1a] px-3 py-1 text-xs font-bold tabular-nums text-[#c6ef2e]">
              {activeCheckIns.length} aktif
            </span>
          </div>

          {activeCheckIns.length === 0 ? (
            <p className="mt-6 rounded-2xl bg-[#f2f2f2] p-6 text-sm text-[#5f5f5f]">
              Saat ini tidak ada sesi check-in aktif.
            </p>
          ) : (
            <div className="mt-5 space-y-3">
              {activeCheckIns.map((row) => {
                const isOnLeave = Boolean(row.leaveExpiresAt);
                const countdown = row.leaveExpiresAt
                  ? formatCountdown(row.leaveExpiresAt, nowMs)
                  : null;
                const isExpired = countdown === "Lewat 1 jam";

                return (
                  <article
                    key={row.id}
                    className="flex flex-col justify-between gap-4 rounded-2xl border border-[#e4e4e4] bg-[#fafafa] p-5 transition hover:border-[#1a1a1a] sm:flex-row sm:items-center"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold tabular-nums text-[#1a1a1a]">
                          #{row.id} · Kursi{" "}
                          {String(row.seatNumber).padStart(2, "0")}
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                            isExpired
                              ? "bg-red-100 text-red-800"
                              : isOnLeave
                                ? "bg-amber-100 text-amber-900"
                                : "bg-[#eaff9d] text-[#1f2910]"
                          }`}
                        >
                          {isExpired
                            ? "Lewat 1 Jam"
                            : isOnLeave
                              ? `Ditinggalkan (${countdown})`
                              : "Aktif"}
                        </span>
                      </div>
                      <p className="mt-1 text-sm text-[#5f5f5f]">
                        {row.venueName} · Masuk{" "}
                        {new Date(row.checkedInAt).toLocaleTimeString("id-ID", {
                          timeZone: "Asia/Jakarta",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}{" "}
                        WIB
                      </p>
                    </div>

                    <Link
                      href={`/check-in/${row.id}`}
                      className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-full border border-[#1a1a1a] bg-white px-5 py-2 text-sm font-bold text-[#1a1a1a] transition hover:bg-[#1a1a1a] hover:text-[#c6ef2e]"
                    >
                      Kelola QR
                    </Link>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
