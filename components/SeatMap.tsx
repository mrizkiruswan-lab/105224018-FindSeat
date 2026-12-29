"use client";

import { memo, useEffect, useState } from "react";
import type { Seat } from "@/lib/types";

type SeatMapProps = {
  seats: Seat[];
  selectedSeatId: string;
  onSelect: (seatId: string) => void;
};

const seatStyles = {
  tersedia:
    "border-[#a8d11e] bg-[#eaff9d] text-[#1f2910] hover:bg-[#c6ef2e]",
  digunakan:
    "cursor-not-allowed border-[#efb8b8] bg-[#fff0f0] text-[#a52f2f]",
  ditinggalkan:
    "cursor-not-allowed border-[#f0d38a] bg-[#fff7df] text-[#8a650b]",
};

function formatCountdown(expiresAt: string, nowMs: number): string {
  const diff = new Date(expiresAt).getTime() - nowMs;
  if (diff <= 0) {
    return "Habis";
  }
  const totalSeconds = Math.floor(diff / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

function SeatMap({
  seats,
  selectedSeatId,
  onSelect,
}: SeatMapProps) {
  const hasTimedLeave = seats.some(
    (seat) => seat.status === "ditinggalkan" && seat.leaveExpiresAt,
  );
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    if (!hasTimedLeave) return;
    const timer = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(timer);
  }, [hasTimedLeave]);

  return (
    <div>
      <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
        {seats.map((seat) => {
          const selected = selectedSeatId === seat.id;
          const available = seat.status === "tersedia";
          const countdown =
            seat.status === "ditinggalkan" && seat.leaveExpiresAt
              ? formatCountdown(seat.leaveExpiresAt, nowMs)
              : null;

          return (
            <button
              key={seat.id}
              type="button"
              disabled={!available}
              aria-pressed={selected}
              aria-label={`Kursi ${seat.number}, ${
                selected
                  ? "dipilih"
                  : countdown
                    ? `ditinggalkan sementara, sisa waktu ${countdown}`
                    : seat.status
              }`}
              onClick={() => onSelect(seat.id)}
              className={`seat-key-3d flex aspect-square min-h-14 flex-col items-center justify-center rounded-2xl border-2 text-sm font-bold tabular-nums focus-visible:outline-offset-2 ${
                selected
                  ? "border-[#1a1a1a] bg-[#1a1a1a] text-[#c6ef2e] ring-2 ring-[#c6ef2e] ring-offset-2"
                  : seatStyles[seat.status]
              }`}
            >
              <span>{String(seat.number).padStart(2, "0")}</span>
              {countdown && (
                <span className="mt-0.5 text-[11px] font-semibold tabular-nums">
                  {countdown}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className="mt-5 flex flex-wrap gap-x-5 gap-y-3 text-xs font-medium text-[#5f5f5f]">
        <span className="flex items-center gap-2">
          <span className="h-3.5 w-3.5 rounded-sm border border-[#a8d11e] bg-[#eaff9d]" />
          Tersedia
        </span>
        <span className="flex items-center gap-2">
          <span className="h-3.5 w-3.5 rounded-sm border border-[#efb8b8] bg-[#fff0f0]" />
          Digunakan
        </span>
        <span className="flex items-center gap-2">
          <span className="h-3.5 w-3.5 rounded-sm border border-[#f0d38a] bg-[#fff7df]" />
          Ditinggalkan sementara
        </span>
      </div>

      <p className="mt-4 text-sm text-[#5f5f5f]">
        Pilih kursi berwarna lime untuk menentukan tempat dudukmu.
      </p>
    </div>
  );
}

export default memo(SeatMap);