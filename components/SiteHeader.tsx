
import Link from "next/link";
import { Suspense } from "react";
import FindSeatLogo from "@/components/FindSeatLogo";
import TautanNav from "@/components/TautanNav";
import HeaderAuth from "@/components/HeaderAuth";

export default function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-[#1a1a1a]/95 backdrop-blur-md">
      <div className="mx-auto flex min-h-20 max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-2 sm:flex-nowrap sm:px-6 lg:px-8">
        <Link
          href="/"
          className="shrink-0 rounded-xl"
          aria-label="FindSeat, halaman beranda"
        >
          <FindSeatLogo size={42} variant="dark" showTagline />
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
