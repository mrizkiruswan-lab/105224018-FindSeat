
import { memo } from "react";
import Link from "next/link";
import type { VenueListItem } from "@/app/tempat/VenueListClient";

type VenueCardProps = {
  venue: VenueListItem;
};

function VenueCard({ venue }: VenueCardProps) {
  return (
    <article className="flex h-full flex-col rounded-3xl border border-[#e4e4e4] bg-white p-6 transition hover:border-[#1a1a1a]">
      <div className="flex items-start justify-between gap-3">
        <span className="rounded-full bg-[#eaff9d] px-3 py-1 text-xs font-bold text-[#1f2910]">
          {venue.category}
        </span>

        <span className="text-xs font-semibold tabular-nums text-[#5f5f5f]">
          {venue.totalSeats} kursi
        </span>
      </div>

      <h2 className="mt-5 text-xl font-bold text-[#1a1a1a]">
        {venue.name}
      </h2>

      <p className="mt-2 text-sm text-[#5f5f5f]">
        {venue.location}
      </p>

      <p className="mt-4 flex-1 text-sm leading-6 text-[#5f5f5f]">
        {venue.description}
      </p>

      <div className="mt-5 rounded-2xl bg-[#f2f2f2] p-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-[#5f5f5f]">
          Kursi tersedia
        </p>

        <p className="mt-1 text-2xl font-bold tabular-nums text-[#1a1a1a]">
          {venue.availableSeats}{" "}
          <span className="text-sm font-medium text-[#5f5f5f]">
            dari {venue.totalSeats} kursi
          </span>
        </p>
      </div>

      <Link
        href={`/tempat/${venue.slug}`}
        className="mt-5 inline-flex min-h-12 items-center justify-center rounded-full bg-[#c6ef2e] px-5 py-3 text-sm font-bold text-[#1a1a1a] transition hover:bg-[#b5dd22] active:bg-[#a3c91a]"
      >
        Lihat Denah Kursi
      </Link>
    </article>
  );
}

export default memo(VenueCard);
