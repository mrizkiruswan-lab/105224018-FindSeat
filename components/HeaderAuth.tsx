
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { auth } from "@/auth";
import TombolKeluar from "@/components/TombolKeluar";

async function AuthContent() {
  await connection();

  const session = await auth();

  if (!session?.user) {
    return (
      <div className="flex items-center gap-2">
        <Link
          href="/masuk"
          className="inline-flex min-h-11 items-center justify-center rounded-full bg-[#c6ef2e] px-5 py-2 text-sm font-bold text-[#1a1a1a] transition hover:bg-[#b5dd22] active:bg-[#a3c91a]"
        >
          Masuk
        </Link>
        <Link
          href="/daftar"
          className="inline-flex min-h-11 items-center justify-center rounded-full border border-white/40 px-5 py-2 text-sm font-semibold text-white transition hover:border-[#c6ef2e] hover:text-[#c6ef2e]"
        >
          Daftar
        </Link>
      </div>
    );
  }

  const isAdmin = session.user.role === "ADMIN";

  return (
    <div className="flex items-center gap-2">
      {isAdmin && (
        <>
          <Link
            href="/admin/venues"
            className="inline-flex min-h-11 items-center justify-center rounded-full bg-[#c6ef2e] px-4 py-2 text-sm font-bold text-[#1a1a1a] transition hover:bg-[#b5dd22]"
          >
            Admin Venue
          </Link>
          <Link
            href="/admin/seats"
            className="inline-flex min-h-11 items-center justify-center rounded-full border border-[#c6ef2e]/60 px-4 py-2 text-sm font-semibold text-[#c6ef2e] transition hover:bg-[#c6ef2e] hover:text-[#1a1a1a]"
          >
            Admin Kursi
          </Link>
        </>
      )}
      <TombolKeluar />
    </div>
  );
}

export default function HeaderAuth() {
  return (
    <Suspense fallback={null}>
      <AuthContent />
    </Suspense>
  );
}
