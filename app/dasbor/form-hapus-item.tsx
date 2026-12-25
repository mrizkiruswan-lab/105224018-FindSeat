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
        className="rounded-lg bg-red-600 px-3 py-2 text-sm font-medium text-white disabled:opacity-60"
      >
        {sedangMemproses ? "Menghapus..." : "Hapus item"}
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
