import { sesiWajib } from "@/lib/dal";
import FormBuatItem from "@/app/dasbor/form-buat-item";

export const instant = false;

export default async function HalamanBuatItem() {
  await sesiWajib();

  return (
    <section className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold text-[#163b32]">Tambah item</h1>
      <p className="mt-2 text-gray-600">
        Masukkan judul dan kategori item yang ingin Anda simpan.
      </p>
      <FormBuatItem />
    </section>
  );
}
