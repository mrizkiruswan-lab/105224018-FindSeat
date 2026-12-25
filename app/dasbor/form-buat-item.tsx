"use client";

import { useActionState } from "react";
import { buatItem } from "./actions";
import { kategoriItem } from "@/lib/validations/item";

export default function FormBuatItem() {
  const [hasil, aksi, sedangMemproses] = useActionState(buatItem, {});

  return (
    <form action={aksi} className="mt-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="judul" className="mb-2 block font-semibold">
            Judul item
          </label>
          <input
            id="judul"
            name="judul"
            required
            minLength={3}
            maxLength={100}
            className="w-full rounded-xl border border-gray-300 px-4 py-3"
          />
        </div>
        <div>
          <label htmlFor="kategori" className="mb-2 block font-semibold">
            Kategori
          </label>
          <select
            id="kategori"
            name="kategori"
            required
            defaultValue=""
            className="w-full rounded-xl border border-gray-300 px-4 py-3"
          >
            <option value="" disabled>
              Pilih kategori
            </option>
            {kategoriItem.map((kategori) => (
              <option key={kategori} value={kategori}>
                {kategori}
              </option>
            ))}
          </select>
        </div>
      </div>
      <button
        type="submit"
        disabled={sedangMemproses}
        className="mt-4 rounded-xl bg-[#147d64] px-4 py-3 font-semibold text-white disabled:opacity-60"
      >
        {sedangMemproses ? "Membuat..." : "Buat item"}
      </button>
      {hasil.pesan && (
        <p
          role={hasil.berhasil ? "status" : "alert"}
          className="mt-2 text-sm text-gray-600"
        >
          {hasil.pesan}
        </p>
      )}
    </form>
  );
}
