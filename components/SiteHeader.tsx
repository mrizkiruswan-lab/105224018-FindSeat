
import Link from "next/link";
import { Suspense } from "react";
import TautanNav from "@/components/TautanNav";
import HeaderAuth from "@/components/HeaderAuth";

export default function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-[#dce8e2] bg-white">
      <div className="mx-auto flex min-h-20 max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-2 sm:flex-nowrap sm:px-6 lg:px-8">
        <Link
          href="/"
          className="flex shrink-0 items-center gap-3 rounded-lg"
          aria-label="FindSeat, halaman beranda"
        >
          <span
            aria-hidden="true"
            className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#147d64] text-xl font-bold text-white"
          >
            F
          </span>

          <span>
            <span className="block text-lg font-bold text-[#163b32] sm:text-xl">
              FindSeat
            </span>
            <span className="block text-xs text-[#61736d] sm:text-sm">
              Temukan tempat dudukmu
            </span>
          </span>
        </Link>

        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <Suspense
            fallback={
              <nav aria-label="Navigasi utama" className="flex gap-2 sm:gap-4">
                <Link href="/" className="rounded-xl px-3 py-3 text-sm">
                  Beranda
                </Link>
                <Link href="/tempat" className="rounded-xl px-3 py-3 text-sm">
                  Cari Tempat
                </Link>
                <Link href="/tentang" className="rounded-xl px-3 py-3 text-sm">
                  Tentang
                </Link>
              </nav>
            }
          >
            <TautanNav />
          </Suspense>

          {<HeaderAuth /> }
        </div>
      </div>
    </header>
  );
}
