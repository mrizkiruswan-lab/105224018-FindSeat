import { ambilCuaca } from "@/lib/eksternal/cuaca";

export default async function KartuCuaca() {
  const cuaca = await ambilCuaca();

  if (cuaca === null) {
    return (
      <p
        role="status"
        className="mt-4 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900"
      >
        Data suhu kampus belum tersedia. Katalog tetap dapat digunakan.
      </p>
    );
  }

  return (
    <p className="mt-4 rounded-xl border border-[#dce8e2] bg-white px-4 py-3 text-sm text-[#61736d]">
      Suhu di sekitar kampus: {cuaca.suhuC} °C (data pukul{" "}
      {cuaca.waktu.slice(11, 16)} WIB, sumber Open-Meteo)
    </p>
  );
}
