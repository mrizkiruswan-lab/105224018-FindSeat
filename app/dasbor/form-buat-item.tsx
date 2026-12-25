"use client";

import { useActionState } from "react";
import { buatItem } from "./actions";

export default function FormBuatItem() {
  const [hasil, aksi, sedangMemproses] = useActionState(buatItem, {});

  return (
    <form action={aksi} className="mt-6">
      <button
        type="submit"
        disabled={sedangMemproses}
        className="rounded-xl bg-[#147d64] px-4 py-3 font-semibold text-white disabled:opacity-60"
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
