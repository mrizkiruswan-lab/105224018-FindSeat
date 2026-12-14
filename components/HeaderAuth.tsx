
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
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
        >
          Masuk
        </Link>
        <Link
          href="/daftar"
          className="rounded-lg border border-[#147d64] px-4 py-2 text-sm font-medium text-[#147d64] hover:bg-[#f1f7f3]"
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
