
"use client";

import { useCallback, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import SeatMap from "@/components/SeatMap";
import type { SeatStatus } from "@/lib/types";

const CheckInForm = dynamic(() => import("@/components/CheckInForm"), {
  ssr: false,
  loading: () => (
    <div
      role="status"
      className="rounded-2xl border border-[#dce8e2] bg-white p-5 sm:p-6"
    >
      <p className="text-sm text-[#61736d]">Memuat formulir check-in…</p>
    </div>
  ),
});

type VenueDetail = {
  id: number;
  slug: string;
  name: string;
  category: string;
  location: string;
  description: string;
  totalSeats: number;
  seats: {
    id: string;
    number: number;
    status: SeatStatus;
    leaveExpiresAt?: string | null;
  }[];
};

type DetailTempatClientProps = {
  venue: VenueDetail;
};

export default function DetailTempatClient({
  venue,
}: DetailTempatClientProps) {
  const [selectedSeatId, setSelectedSeatId] = useState<string>("");

  const selectedSeat = useMemo(
    () =>
      venue.seats.find((seat) => seat.id === selectedSeatId) ?? null,
    [venue.seats, selectedSeatId]
  );

  const seatCounts = useMemo(() => {
    let available = 0;
    let occupied = 0;
    let temporary = 0;
    for (const seat of venue.seats) {
      if (seat.status === "tersedia") available += 1;
      else if (seat.status === "digunakan") occupied += 1;
      else temporary += 1;
    }
    return { available, occupied, temporary };
  }, [venue.seats]);

  const handleSeatSelect = useCallback(
    (seatId: string) => {
      const seat = venue.seats.find((item) => item.id === seatId);

      if (!seat || seat.status !== "tersedia") {
        return;
      }

      setSelectedSeatId(seatId);
    },
    [venue.seats]
  );

  return (
    <main className="min-h-screen bg-[#f5faf7] px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <section className="mb-8">
          <p className="mb-3 text-sm font-bold uppercase tracking-widest text-[#147d64]">
            {venue.category}
          </p>

          <h1 className="text-3xl font-bold text-[#163b32] sm:text-4xl">
            {venue.name}
          </h1>

          <p className="mt-3 text-lg text-[#61736d]">
            {venue.location}
          </p>

          <p className="mt-4 max-w-3xl leading-7 text-[#61736d]">
            {venue.description}
          </p>
        </section>

        <section className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-[#dce8e2] bg-white p-6">
            <p className="text-sm text-[#61736d]">Total kursi</p>
            <p className="mt-2 text-3xl font-bold tabular-nums text-[#163b32]">
              {venue.totalSeats}
            </p>
          </div>

          <div className="rounded-2xl border border-[#dce8e2] bg-white p-6">
            <p className="text-sm text-[#61736d]">Kursi tersedia</p>
            <p className="mt-2 text-3xl font-bold tabular-nums text-[#147d64]">
              {seatCounts.available}
            </p>
          </div>

          <div className="rounded-2xl border border-[#dce8e2] bg-white p-6">
            <p className="text-sm text-[#61736d]">
              Digunakan / ditinggalkan
            </p>
            <p className="mt-2 text-3xl font-bold tabular-nums text-[#163b32]">
              {seatCounts.occupied}{" "}
              <span className="text-base font-medium text-[#61736d]">
                / {seatCounts.temporary}
              </span>
            </p>
          </div>
        </section>

        <section className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          <div className="rounded-2xl border border-[#dce8e2] bg-white p-5 sm:p-6 lg:col-span-7">
            <h2 className="text-xl font-bold text-[#163b32]">
              Denah tempat duduk
            </h2>

            <p className="mt-2 text-[#61736d]">
              Pilih kursi hijau yang ingin digunakan.
            </p>

            <div className="mt-6">
              <SeatMap
                seats={venue.seats}
                selectedSeatId={selectedSeatId}
                onSelect={handleSeatSelect}
              />
            </div>
          </div>

          <div className="space-y-6 lg:col-span-5">
            {selectedSeat ? (
              <CheckInForm
                seatId={Number(selectedSeat.id)}
                seatNumber={selectedSeat.number}
                venueName={venue.name}
              />
            ) : (
              <div className="rounded-2xl border border-dashed border-[#cbded4] bg-white/50 p-6">
                <h2 className="font-bold text-[#163b32]">
                  Belum ada kursi dipilih
                </h2>
                <p className="mt-2 leading-6 text-[#61736d]">
                  Pilih kursi yang tersedia pada denah untuk melanjutkan
                  proses check-in.
                </p>
              </div>
            )}

            <div className="rounded-2xl border border-[#dce8e2] bg-[#edf7f2] p-5">
              <h3 className="font-bold text-[#163b32]">
                Informasi penggunaan kursi
              </h3>
              <p className="mt-2 text-sm leading-6 text-[#61736d]">
                Setelah check-in berhasil, status kursi akan berubah
                menjadi digunakan dan data check-in tersimpan di database.
              </p>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
