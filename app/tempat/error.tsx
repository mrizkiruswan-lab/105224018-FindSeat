
"use client";

import { useEffect } from "react";

export default function ErrorTempat({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  useEffect(() => {
    console.error("galat katalog", error.digest);
  }, [error.digest]);

  return (
    <main
      role="alert"
      className="mx-auto flex min-h-[60vh] max-w-3xl flex-col items-center justify-center px-4 py-12 text-center"
    >
      <h1 className="text-3xl font-bold text-[#163b32]">
        Katalog gagal dimuat
      </h1>

      <p className="mt-4 leading-7 text-[#61736d]">
        Periksa koneksi Anda, lalu coba lagi.
      </p>

      <button
        type="button"
        onClick={() => retry()}
        className="mt-6 min-h-11 rounded-xl bg-[#147d64] px-5 py-3 font-semibold text-white hover:bg-[#0b5b49]"
      >
        Coba lagi
      </button>
    </main>
  );
}
