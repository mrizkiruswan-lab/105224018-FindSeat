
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
          className="inline-flex min-h-11 items-center justify-center rounded-xl bg-[#147d64] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#0b5b49] active:bg-[#094739]"
        >
          Masuk
        </Link>
        <Link
          href="/daftar"
          className="inline-flex min-h-11 items-center justify-center rounded-xl border border-[#147d64] px-4 py-2 text-sm font-semibold text-[#147d64] transition hover:bg-[#f1f7f3] active:bg-[#e5f4ed]"
        >
          Daftar
        </Link>
      </div>
    );
  }

  return <TombolKeluar />;
}

export default function HeaderAuth() {
  return (
    <Suspense fallback={null}>
      <AuthContent />
    </Suspense>
  );
}
