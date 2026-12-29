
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
      <p className="mt-2 text-sm text-[#5f5f5f]">
        Data diambil pukul {waktuDiambil} WIB
      </p>

      <div className="mt-8 rounded-3xl border border-[#e4e4e4] bg-[#f2f2f2] p-5 sm:p-6">
        <label htmlFor="venue-search" className="sr-only">
          Cari tempat
        </label>

        <input
          id="venue-search"
          type="search"
          value={keyword}
          onChange={(event) => setKeyword(event.target.value)}
          placeholder="Cari nama tempat, lokasi, atau deskripsi..."
          className="min-h-12 w-full rounded-full border border-[#d0d0d0] bg-white px-5 py-3 text-base text-[#1a1a1a] placeholder:text-[#5f5f5f] focus:border-[#1a1a1a] focus:outline-none focus:ring-2 focus:ring-[#c6ef2e]"
        />

        <fieldset className="mt-5">
          <legend className="mb-3 text-sm font-bold text-[#1a1a1a]">
            Filter kategori
          </legend>

          <div className="flex flex-wrap gap-2">
            {categories.map((item) => (
              <button
                key={item}
                type="button"
                aria-pressed={category === item}
                onClick={() => setCategory(item)}
                className={`min-h-11 rounded-full border px-5 py-2 text-sm font-bold transition ${
                  category === item
                    ? "border-[#1a1a1a] bg-[#1a1a1a] text-[#c6ef2e]"
                    : "border-[#d0d0d0] bg-white text-[#272727] hover:border-[#1a1a1a]"
                }`}
              >
                {item}
              </button>
            ))}
          </div>
        </fieldset>
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-bold text-[#1a1a1a]">
          Daftar tempat
        </h2>

        <p className="text-sm text-[#5f5f5f]" aria-live="polite">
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
        <div className="mt-5 rounded-3xl border border-dashed border-[#d0d0d0] bg-white px-5 py-12 text-center">
          <h3 className="text-lg font-bold text-[#1a1a1a]">
            Tempat tidak ditemukan
          </h3>

          <p className="mt-2 text-sm text-[#5f5f5f]">
            Coba kata kunci lain atau pilih kategori Semua.
          </p>

          <button
            type="button"
            onClick={handleReset}
            className="mt-5 min-h-11 rounded-full bg-[#c6ef2e] px-6 py-2.5 text-sm font-bold text-[#1a1a1a] transition hover:bg-[#b5dd22]"
          >
            Reset pencarian
          </button>
        </div>
      )}
    </>
  );
}
