"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import QRCode from "qrcode";

type CheckInQRCodeProps = {
  checkInId: number;
  seatNumber: number;
  venueName: string;
  checkedInAt: string;
  onReset?: () => void;
};

export default function CheckInQRCode({
  checkInId,
  seatNumber,
  venueName,
  checkedInAt,
  onReset,
}: CheckInQRCodeProps) {
  const [qrDataUrl, setQrDataUrl] = useState<string>("");
  const [qrError, setQrError] = useState<string>("");

  const receiptPath = `/check-in/${checkInId}`;

  useEffect(() => {
    let active = true;
    const verifyUrl = `${window.location.origin}${receiptPath}`;

    QRCode.toDataURL(verifyUrl, {
      width: 240,
      margin: 2,
      errorCorrectionLevel: "M",
      color: {
        dark: "#163b32",
        light: "#ffffff",
      },
    })
      .then((url) => {
        if (active) {
          setQrDataUrl(url);
          setQrError("");
        }
      })
      .catch(() => {
        if (active) {
          setQrError("Gagal membuat QR code. Gunakan tautan bukti di bawah.");
        }
      });

    return () => {
      active = false;
    };
  }, [receiptPath]);

  const formattedTime = new Date(checkedInAt).toLocaleString("id-ID", {
    timeZone: "Asia/Jakarta",
    dateStyle: "medium",
    timeStyle: "short",
  });

  function handleDownload() {
    if (!qrDataUrl) return;
    const link = document.createElement("a");
    link.href = qrDataUrl;
    link.download = `findseat-checkin-${checkInId}-kursi-${String(seatNumber).padStart(2, "0")}.png`;
    link.click();
  }

  return (
    <div
      role="status"
      className="rounded-2xl border border-[#a9d8c2] bg-white p-5 sm:p-6"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-[#147d64]">
            Check-in berhasil
          </p>
          <h2 className="mt-1 text-xl font-bold text-[#163b32]">
            QR Code Kursi {String(seatNumber).padStart(2, "0")}
          </h2>
        </div>
        <span className="rounded-full bg-[#e5f4ed] px-3 py-1 text-xs font-semibold text-[#0b5b49]">
          #{checkInId}
        </span>
      </div>

      <p className="mt-2 text-sm text-[#61736d]">
        {venueName} · {formattedTime} WIB
      </p>

      <div className="mt-5 flex justify-center rounded-2xl border border-[#dce8e2] bg-[#f7faf8] p-4">
        {qrDataUrl ? (
          // data: URL dihasilkan lokal di browser oleh library qrcode (tanpa request eksternal).
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={qrDataUrl}
            alt={`QR Code bukti check-in #${checkInId} untuk kursi ${seatNumber} di ${venueName}`}
            width={240}
            height={240}
            className="h-60 w-60 rounded-xl bg-white"
          />
        ) : qrError ? (
          <p className="flex h-60 w-60 items-center justify-center text-center text-sm text-red-600">
            {qrError}
          </p>
        ) : (
          <div
            aria-label="Membuat QR Code"
            className="h-60 w-60 animate-pulse rounded-xl bg-[#dce8e2]"
          />
        )}
      </div>

      <p className="mt-4 text-center text-xs leading-5 text-[#61736d]">
        Pindai QR code ini untuk membuka bukti check-in terverifikasi
        tanda tangan digital Ed25519.
      </p>

      <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
        <button
          type="button"
          onClick={handleDownload}
          disabled={!qrDataUrl}
          className="inline-flex min-h-11 flex-1 items-center justify-center rounded-xl bg-[#147d64] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0b5b49] disabled:cursor-not-allowed disabled:opacity-60"
        >
          Unduh QR (PNG)
        </button>

        <Link
          href={receiptPath}
          className="inline-flex min-h-11 flex-1 items-center justify-center rounded-xl border border-[#147d64] px-4 py-2.5 text-sm font-semibold text-[#147d64] transition hover:bg-[#f1f7f3]"
        >
          Lihat Bukti
        </Link>
      </div>

      {onReset && (
        <button
          type="button"
          onClick={onReset}
          className="mt-3 min-h-10 w-full rounded-xl text-sm font-medium text-[#61736d] transition hover:bg-[#f7faf8] hover:text-[#163b32]"
        >
          Tutup QR Code
        </button>
      )}
    </div>
  );
}
