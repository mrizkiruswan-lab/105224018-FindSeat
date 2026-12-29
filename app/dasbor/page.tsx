import { daftarItemMilik } from "@/lib/layanan/item";
import { sesiWajib } from "@/lib/dal";
import BackButton from "@/components/BackButton";
import FormBuatItem from "./form-buat-item";
import FormHapusItem from "./form-hapus-item";

export const instant = false;

export default async function HalamanDasbor() {
  const pengguna = await sesiWajib();
  const items = await daftarItemMilik(pengguna);

  return (
    <section className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-6">
        <BackButton href="/tempat" label="Kembali ke Cari Tempat" />
      </div>

      <h1 className="text-3xl font-bold tracking-tight text-[#1a1a1a]">
        Dasbor
      </h1>
      <p className="mt-2 text-[#5f5f5f]">
        Item yang terlihat dibatasi sesuai akses akun Anda.
      </p>
      <FormBuatItem />

      {items.length === 0 ? (
        <p className="mt-8 rounded-3xl border border-[#e4e4e4] bg-white p-6 text-[#5f5f5f]">
          Belum ada item untuk ditampilkan.
        </p>
      ) : (
        <ul className="mt-8 space-y-3">
          {items.map((item) => (
            <li
              key={item.id}
              className="rounded-3xl border border-[#e4e4e4] bg-white p-5"
            >
              <p className="font-bold text-[#1a1a1a]">{item.judul}</p>
              <p className="mt-1 text-sm text-[#5f5f5f]">{item.kategori}</p>
              <p className="mt-1 text-xs text-[#5f5f5f]">{item.id}</p>
              <FormHapusItem id={item.id} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
