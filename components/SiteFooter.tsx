import Link from "next/link";
import FindSeatLogo from "@/components/FindSeatLogo";

export default function SiteFooter() {
  return (
    <footer className="mt-16 bg-[#1a1a1a] text-white">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-12 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
        <div>
          <FindSeatLogo size={38} variant="dark" />
          <p className="mt-3 max-w-md text-sm leading-6 text-[#d4d4d4]">
            Membantu kamu menemukan tempat duduk yang tersedia dengan lebih
            mudah, teratur, dan terverifikasi QR code.
          </p>
        </div>

        <nav aria-label="Navigasi footer">
          <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm font-medium text-[#d4d4d4]">
            <li>
              <Link href="/" className="hover-link rounded hover:text-[#c6ef2e]">
                Beranda
              </Link>
            </li>
            <li>
              <Link href="/tempat" className="hover-link rounded hover:text-[#c6ef2e]">
                Cari Tempat
              </Link>
            </li>
            <li>
              <Link href="/tentang" className="hover-link rounded hover:text-[#c6ef2e]">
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