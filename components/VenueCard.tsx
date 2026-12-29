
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

  return (
    <article className="tilt-card-3d flex h-full flex-col overflow-hidden rounded-3xl border border-[#e4e4e4] bg-white hover:border-[#1a1a1a]">
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#e4e4e4]">
        <Image
          src={imageSrc}
          alt={`Suasana kursi dan ruangan di ${venue.name}`}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="object-cover"
        />
      </div>

      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-start justify-between gap-3">
          <span className="rounded-full bg-[#eaff9d] px-3 py-1 text-xs font-bold text-[#1f2910]">
            {venue.category}
          </span>

          <span className="text-xs font-semibold tabular-nums text-[#5f5f5f]">
            {venue.totalSeats} kursi
          </span>
        </div>

        <h2 className="mt-4 text-xl font-bold text-[#1a1a1a]">
          {venue.name}
        </h2>

        <p className="mt-2 text-sm text-[#5f5f5f]">
          {venue.location}
        </p>

        <p className="mt-3 flex-1 text-sm leading-6 text-[#5f5f5f]">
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
          className="btn-3d-lime mt-5 inline-flex min-h-12 items-center justify-center rounded-full bg-[#c6ef2e] px-5 py-3 text-sm font-bold text-[#1a1a1a] hover:bg-[#b5dd22]"
        >
          Lihat Denah Kursi
        </Link>
      </div>
    </article>
  );
}

export default memo(VenueCard);
