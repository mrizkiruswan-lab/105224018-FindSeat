import { ambilCuaca } from "@/lib/eksternal/cuaca";

export default async function KartuCuaca() {
  const cuaca = await ambilCuaca();

  if (cuaca === null) {
    return (
      <div
        role="status"
        className="mt-5 flex min-h-[76px] items-center gap-4 rounded-2xl border border-amber-300 bg-amber-50 px-5 py-4 text-amber-950"
      >
        <div
          aria-hidden="true"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-200/70 text-amber-900"
        >
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M12 9v4" />
            <path d="M12 17h.01" />
            <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
          </svg>
        </div>
        <div>
          <p className="text-sm font-bold text-amber-950">
            Data suhu kampus belum tersedia
          </p>
          <p className="mt-0.5 text-xs text-amber-900">
            Katalog tempat dan ketersediaan kursi tetap dapat digunakan normal.
          </p>
        </div>
      </div>
    );
  }

  const jam = cuaca.waktu.slice(11, 16);

  return (
    <div className="mt-5 flex min-h-[76px] items-center justify-between gap-4 rounded-2xl bg-[#1a1a1a] px-5 py-4 text-white shadow-[0_6px_0_#c6ef2e]">
      <div className="flex items-center gap-4">
        <div
          aria-hidden="true"
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#272727] text-[#c6ef2e]"
        >
          <svg
            width="26"
            height="26"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2" />
            <path d="M12 20v2" />
            <path d="m4.93 4.93 1.41 1.41" />
            <path d="m17.66 17.66 1.41 1.41" />
            <path d="M2 12h2" />
            <path d="M20 12h2" />
            <path d="m6.34 17.66-1.41 1.41" />
            <path d="m19.07 4.93-1.41 1.41" />
          </svg>
        </div>

        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#d4d4d4]">
            Cuaca sekitar kampus
          </p>
          <p className="mt-0.5 text-xs text-[#d4d4d4]">
            Diperbarui pukul {jam} WIB · Sumber Open-Meteo
          </p>
        </div>
      </div>

      <p className="shrink-0 font-[var(--font-montserrat)] text-3xl font-bold tabular-nums text-[#c6ef2e]">
        {cuaca.suhuC}°C
      </p>
    </div>
  );
}
