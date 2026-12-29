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
        className="btn-3d-lime mt-4 min-h-11 rounded-full bg-[#c6ef2e] px-6 py-2.5 text-sm font-bold text-[#1a1a1a] hover:bg-[#b5dd22] disabled:opacity-60"
      >
        {sedangMemproses ? "Membuat..." : "Buat item"}
      </button>
      {hasil.pesan && (
        <p
          role={hasil.berhasil ? "status" : "alert"}
          className="mt-2 text-sm text-[#5f5f5f]"
        >
          {hasil.pesan}
        </p>
      )}
    </form>
  );
}
