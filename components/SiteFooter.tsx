import Link from "next/link";

export default function SiteFooter() {
  return (
    <footer className="mt-16 bg-[#1a1a1a] text-white">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-12 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
        <div>
          <p className="font-[var(--font-montserrat)] text-xl font-bold tracking-tight text-white">
            Find<span className="text-[#c6ef2e]">Seat</span>
          </p>
          <p className="mt-2 max-w-md text-sm leading-6 text-[#d4d4d4]">
            Membantu kamu menemukan tempat duduk yang tersedia dengan lebih
            mudah, teratur, dan terverifikasi QR code.
          </p>
        </div>

        <nav aria-label="Navigasi footer">
          <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm font-medium text-[#d4d4d4]">
            <li>
              <Link href="/" className="rounded transition hover:text-[#c6ef2e]">
                Beranda
              </Link>
            </li>
            <li>
              <Link href="/tempat" className="rounded transition hover:text-[#c6ef2e]">
                Cari Tempat
              </Link>
            </li>
            <li>
              <Link href="/tentang" className="rounded transition hover:text-[#c6ef2e]">
                Tentang
              </Link>
            </li>
          </ul>
        </nav>
      </div>

      <div className="border-t border-white/10 px-4 py-5 text-center text-xs text-[#d4d4d4]">
        © 2026 FindSeat. Proyek pengembangan aplikasi web.
      </div>
    </footer>
  );
}