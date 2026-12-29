
import Link from "next/link";
import { Suspense } from "react";
import TautanNav from "@/components/TautanNav";
import HeaderAuth from "@/components/HeaderAuth";

export default function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-[#1a1a1a]/95 backdrop-blur-md">
      <div className="mx-auto flex min-h-20 max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-2 sm:flex-nowrap sm:px-6 lg:px-8">
        <Link
          href="/"
          className="flex shrink-0 items-center gap-3 rounded-lg"
          aria-label="FindSeat, halaman beranda"
        >
          <span
            aria-hidden="true"
            className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#c6ef2e] text-xl font-extrabold text-[#1a1a1a]"
          >
            F
          </span>

          <span>
            <span className="block font-[var(--font-montserrat)] text-lg font-bold tracking-tight text-white sm:text-xl">
              FindSeat
            </span>
            <span className="block text-xs text-[#d4d4d4] sm:text-sm">
              Temukan tempat dudukmu
            </span>
          </span>
        </Link>

        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <Suspense
            fallback={
              <nav aria-label="Navigasi utama" className="flex gap-2 sm:gap-4">
                <Link href="/" className="rounded-full px-3 py-2 text-sm text-white">
                  Beranda
                </Link>
                <Link href="/tempat" className="rounded-full px-3 py-2 text-sm text-white">
                  Cari Tempat
                </Link>
                <Link href="/tentang" className="rounded-full px-3 py-2 text-sm text-white">
                  Tentang
                </Link>
              </nav>
            }
          >
            <TautanNav />
          </Suspense>

          <HeaderAuth />
        </div>
      </div>
    </header>
  );
}
