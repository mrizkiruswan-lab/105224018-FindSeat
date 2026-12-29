
import { memo } from "react";
import Image from "next/image";
import Link from "next/link";
import type { VenueListItem } from "@/app/tempat/VenueListClient";
import { getVenueImage } from "@/lib/venue-images";

type VenueCardProps = {
  venue: VenueListItem;
};

function VenueCard({ venue }: VenueCardProps) {
  const imageSrc = getVenueImage(venue.slug, venue.category);
  const pct =
    venue.totalSeats > 0
      ? Math.round((venue.availableSeats / venue.totalSeats) * 100)
      : 0;

  return (
    <article className="tilt-card-3d flex h-full flex-col overflow-hidden rounded-3xl border border-white/10 bg-[#1d1d1d] text-white hover:border-[#c6ef2e]/60">
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#272727]">
        <Image
          src={imageSrc}
          alt={`Suasana kursi dan ruangan di ${venue.name}`}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="object-cover"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1d1d1d] via-transparent to-transparent"
        />
        <span className="absolute left-4 top-4 rounded-full bg-[#c6ef2e] px-3 py-1 text-xs font-bold text-[#1a1a1a]">
          {venue.category}
        </span>
        <span className="absolute right-4 top-4 rounded-full bg-black/60 px-3 py-1 text-xs font-bold tabular-nums text-white backdrop-blur-sm">
          {venue.totalSeats} kursi
        </span>
      </div>

      <div className="flex flex-1 flex-col p-6">
        <h2 className="text-xl font-bold text-white">
          {venue.name}
        </h2>

        <p className="mt-1.5 text-sm text-[#d4d4d4]">
          {venue.location}
        </p>

        <p className="mt-3 flex-1 text-sm leading-6 text-[#b5b5b5]">
          {venue.description}
        </p>

        <div className="mt-5 rounded-2xl border border-white/10 bg-[#141414] p-4">
          <div className="flex items-baseline justify-between gap-2">
            <p className="text-2xl font-bold tabular-nums text-[#c6ef2e]">
              {venue.availableSeats}
              <span className="ml-1.5 text-sm font-medium text-[#d4d4d4]">
                / {venue.totalSeats} kursi
              </span>
            </p>
            <span className="text-xs font-bold tabular-nums text-[#d4d4d4]">
              {pct}% kosong
            </span>
          </div>
          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-[#c6ef2e]"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>

        <Link
          href={`/tempat/${venue.slug}`}
          className="btn-3d-lime mt-5 inline-flex min-h-12 items-center justify-center rounded-full bg-[#c6ef2e] px-5 py-3 text-sm font-bold text-[#1a1a1a] hover:bg-[#b5dd22]"
        >
          Lihat Denah Kursi
        </Link>
      </div>
    </article>
  );
}

export default memo(VenueCard);
