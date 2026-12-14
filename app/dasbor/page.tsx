import { daftarItemMilik } from "@/lib/layanan/item";
import { sesiWajib } from "@/lib/dal";
import FormBuatItem from "./form-buat-item";
import FormHapusItem from "./form-hapus-item";

export const instant = false;

export default async function HalamanDasbor() {
  const pengguna = await sesiWajib();
  const items = await daftarItemMilik(pengguna);

  return (
    <section className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold text-[#163b32]">Dasbor</h1>
      <p className="mt-2 text-gray-600">
        Item yang terlihat dibatasi sesuai akses akun Anda.
      </p>
      <FormBuatItem />

      {items.length === 0 ? (
        <p className="mt-8 rounded-xl border border-[#dce8e2] bg-white p-6 text-gray-600">
          Belum ada item untuk ditampilkan.
        </p>
      ) : (
        <ul className="mt-8 space-y-3">
          {items.map((item) => (
            <li
              key={item.id}
              className="rounded-xl border border-[#dce8e2] bg-white p-5"
            >
              <span className="font-medium text-[#163b32]">Item</span>
              <span className="ml-2 text-sm text-gray-600">{item.id}</span>
              <FormHapusItem id={item.id} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
