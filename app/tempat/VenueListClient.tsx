
"use client";

import { useCallback, useDeferredValue, useMemo, useState } from "react";
import VenueCard from "@/components/VenueCard";

export type VenueListItem = {
  id: number;
  slug: string;
  name: string;
  category: string;
  location: string;
  description: string;
  totalSeats: number;
  availableSeats: number;
};

export default function VenueListClient({
  venues,
  waktuDiambil,
}: {
  venues: VenueListItem[];
  waktuDiambil: string;
}) {
  const [keyword, setKeyword] = useState("");
  const [category, setCategory] = useState("Semua");
  const deferredKeyword = useDeferredValue(keyword);

  const categories = useMemo(
    () => [
      "Semua",
      ...Array.from(new Set(venues.map((venue) => venue.category))),
    ],
    [venues],
  );

  const filteredVenues = useMemo(() => {
    const query = deferredKeyword.trim().toLowerCase();

    return venues.filter((venue) => {
      const matchesKeyword =
        !query ||
        venue.name.toLowerCase().includes(query) ||
        venue.location.toLowerCase().includes(query) ||
        venue.description.toLowerCase().includes(query);

      const matchesCategory =
        category === "Semua" || venue.category === category;

      return matchesKeyword && matchesCategory;
    });
  }, [deferredKeyword, category, venues]);

  const handleReset = useCallback(() => {
    setKeyword("");
    setCategory("Semua");
  }, []);

  return (
    <>
      <p className="mt-2 text-sm text-[#61736d]">
        Data diambil pukul {waktuDiambil} WIB
      </p>

      <div className="mt-8 rounded-2xl border border-[#dce8e2] bg-[#f1f7f3] p-5 sm:p-6">
        <label htmlFor="venue-search" className="sr-only">
          Cari tempat
        </label>

        <input
          id="venue-search"
          type="search"
          value={keyword}
          onChange={(event) => setKeyword(event.target.value)}
          placeholder="Cari nama tempat, lokasi, atau deskripsi..."
          className="min-h-12 w-full rounded-xl border border-[#c9dcd1] bg-white px-4 py-3 text-base text-[#163b32] placeholder:text-[#4e5f59] focus:border-[#147d64] focus:outline-none focus:ring-2 focus:ring-[#147d64]/20"
        />

        <fieldset className="mt-5">
          <legend className="mb-3 text-sm font-semibold text-[#163b32]">
            Filter kategori
          </legend>

          <div className="flex flex-wrap gap-2">
            {categories.map((item) => (
              <button
                key={item}
                type="button"
                aria-pressed={category === item}
                onClick={() => setCategory(item)}
                className={`min-h-11 rounded-full border px-4 py-2 text-sm font-semibold transition ${
                  category === item
                    ? "border-[#147d64] bg-[#147d64] text-white"
                    : "border-[#c9dcd1] bg-white text-[#4e5f59] hover:border-[#147d64] hover:text-[#163b32]"
                }`}
              >
                {item}
              </button>
            ))}
          </div>
        </fieldset>
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-bold text-[#163b32]">
          Daftar tempat
        </h2>

        <p className="text-sm text-[#61736d]" aria-live="polite">
          {filteredVenues.length} tempat ditemukan
        </p>
      </div>

      {filteredVenues.length > 0 ? (
        <div className="mt-5 grid items-stretch gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredVenues.map((venue) => (
            <VenueCard key={venue.id} venue={venue} />
          ))}
        </div>
      ) : (
        <div className="mt-5 rounded-2xl border border-dashed border-[#cbdcd2] bg-white px-5 py-12 text-center">
          <h3 className="text-lg font-bold text-[#163b32]">
            Tempat tidak ditemukan
          </h3>

          <p className="mt-2 text-sm text-[#61736d]">
            Coba kata kunci lain atau pilih kategori Semua.
          </p>

          <button
            type="button"
            onClick={handleReset}
            className="mt-5 min-h-11 rounded-xl bg-[#147d64] px-5 py-3 text-sm font-semibold text-white hover:bg-[#0b5b49]"
          >
            Reset pencarian
          </button>
        </div>
      )}
    </>
  );
}
