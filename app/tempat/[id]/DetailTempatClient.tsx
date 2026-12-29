
"use client";

import { useCallback, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import BackButton from "@/components/BackButton";
import SeatMap from "@/components/SeatMap";
import { getVenueImage } from "@/lib/venue-images";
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
    <div className="min-h-screen bg-[#fafafa] px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-6">
          <BackButton href="/tempat" label="Kembali ke Daftar Tempat" />
        </div>

        <section className="relative mb-8 overflow-hidden rounded-3xl bg-[#1a1a1a] text-white">
          <Image
            src={getVenueImage(venue.slug, venue.category)}
            alt={`Suasana kursi dan ruangan di ${venue.name}`}
            fill
            priority
            sizes="(max-width: 1280px) 100vw, 1280px"
            className="object-cover opacity-50"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1a1a1a]/95 via-[#1a1a1a]/70 to-[#1a1a1a]/40"
          />
          <div className="relative z-10 p-7 sm:p-10">
            <span className="inline-flex rounded-full bg-[#c6ef2e] px-3 py-1 text-xs font-bold text-[#1a1a1a]">
              {venue.category}
            </span>

            <h1 className="mt-4 text-3xl font-bold tracking-tight text-white sm:text-4xl">
              {venue.name}
            </h1>

            <p className="mt-2 text-lg text-[#e4e4e4]">
              {venue.location}
            </p>

            <p className="mt-4 max-w-3xl leading-7 text-[#d4d4d4]">
              {venue.description}
            </p>
          </div>
        </section>

        <section className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-3xl border border-[#e4e4e4] bg-white p-6">
            <p className="text-sm text-[#5f5f5f]">Total kursi</p>
            <p className="mt-2 text-3xl font-bold tabular-nums text-[#1a1a1a]">
              {venue.totalSeats}
            </p>
          </div>

          <div className="rounded-3xl border border-[#1a1a1a] bg-[#1a1a1a] p-6 text-white">
            <p className="text-sm text-[#d4d4d4]">Kursi tersedia</p>
            <p className="mt-2 text-3xl font-bold tabular-nums text-[#c6ef2e]">
              {seatCounts.available}
            </p>
          </div>

          <div className="rounded-3xl border border-[#e4e4e4] bg-white p-6">
            <p className="text-sm text-[#5f5f5f]">
              Digunakan / ditinggalkan
            </p>
            <p className="mt-2 text-3xl font-bold tabular-nums text-[#1a1a1a]">
              {seatCounts.occupied}{" "}
              <span className="text-base font-medium text-[#5f5f5f]">
                / {seatCounts.temporary}
              </span>
            </p>
          </div>
        </section>

        <section className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          <div className="rounded-3xl border border-[#e4e4e4] bg-white p-5 sm:p-6 lg:col-span-7">
            <h2 className="text-xl font-bold text-[#1a1a1a]">
              Denah tempat duduk
            </h2>

            <p className="mt-2 text-[#5f5f5f]">
              Pilih kursi yang tersedia untuk melanjutkan proses check-in.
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
              <div className="rounded-3xl border border-dashed border-[#d0d0d0] bg-white p-6">
                <h2 className="font-bold text-[#1a1a1a]">
                  Belum ada kursi dipilih
                </h2>
                <p className="mt-2 leading-6 text-[#5f5f5f]">
                  Pilih kursi yang tersedia pada denah untuk melanjutkan
                  proses check-in.
                </p>
              </div>
            )}

            <div className="rounded-3xl border border-[#e4e4e4] bg-[#f2f2f2] p-5">
              <h3 className="font-bold text-[#1a1a1a]">
                Informasi penggunaan kursi
              </h3>
              <p className="mt-2 text-sm leading-6 text-[#5f5f5f]">
                Setelah check-in berhasil, status kursi berubah menjadi
                digunakan dan QR code bukti check-in langsung ditampilkan untuk
                dipindai oleh pengawas.
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
