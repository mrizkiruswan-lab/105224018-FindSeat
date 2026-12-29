
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navLinks = [
  { href: "/", label: "Beranda" },
  { href: "/tempat", label: "Cari Tempat" },
  { href: "/tentang", label: "Tentang" },
];

export default function TautanNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Navigasi utama"
      className="flex items-center gap-2 sm:gap-4"
    >
      {navLinks.map((link) => {
        const active =
          link.href === "/"
            ? pathname === "/"
            : link.href === "/tempat"
              ? pathname.startsWith("/tempat")
              : pathname === link.href;

        return (
          <Link
            key={link.href}
            href={link.href}
            aria-current={active ? "page" : undefined}
            className={`inline-flex min-h-11 items-center rounded-full px-4 py-2 text-sm font-semibold transition ${
              active
                ? "bg-[#c6ef2e] text-[#1a1a1a]"
                : "text-white hover:bg-white/10"
            }`}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}
