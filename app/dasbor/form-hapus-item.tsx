"use client";

import { useActionState } from "react";
import { hapusItem } from "./actions";

export default function FormHapusItem({ id }: { id: string }) {
  const [hasil, aksi, sedangMemproses] = useActionState(hapusItem, {});

  return (
    <form action={aksi} className="mt-3">
      <input type="hidden" name="id" value={id} />
      <button
        type="submit"
        disabled={sedangMemproses}
        className="min-h-10 rounded-full bg-red-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-700 disabled:opacity-60"
      >
        {sedangMemproses ? "Menghapus..." : "Hapus item"}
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
