"use client";

import { useActionState } from "react";
import Link from "next/link";
import { masuk } from "../actions";

export default function FormMasuk() {
  const [hasil, aksi, sedangMemproses] = useActionState(masuk, {});

  return (
    <form action={aksi} className="space-y-5">
      <div>
        <label htmlFor="email" className="mb-2 block font-semibold">
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          autoComplete="email"
          className="w-full rounded-xl border border-gray-300 px-4 py-3"
          placeholder="nama@email.com"
        />
      </div>

      <div>
        <label htmlFor="password" className="mb-2 block font-semibold">
          Kata sandi
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          minLength={8}
          autoComplete="current-password"
          className="w-full rounded-xl border border-gray-300 px-4 py-3"
          placeholder="Masukkan kata sandi"
        />
      </div>

      {hasil.pesan && (
        <p role="alert" className="text-sm text-red-600">
          {hasil.pesan}
        </p>
      )}

      <button
        type="submit"
        disabled={sedangMemproses}
        className="min-h-12 w-full rounded-xl bg-[#147d64] px-4 py-3 font-semibold text-white transition hover:bg-[#0b5b49] active:bg-[#094739] disabled:opacity-60"
      >
        {sedangMemproses ? "Memproses..." : "Masuk"}
      </button>

      <p className="text-center text-sm text-[#4e5f59]">
        Belum punya akun?{" "}
        <Link href="/daftar" className="font-semibold text-[#147d64] hover:underline">
          Daftar
        </Link>
      </p>
    </form>
  );
}
