import { connection } from "next/server";
import { Suspense } from "react";
import { daftarVenuePublik } from "@/lib/layanan/venue";
import { requireAuth } from "@/lib/auth/authorization";
import KartuCuaca from "@/components/KartuCuaca";
import VenueListClient from "./VenueListClient";

export const instant = false;

async function CatalogSection() {
  await connection();
  await requireAuth();

  const { items, diambilPada } = await daftarVenuePublik();
  const waktuDiambil = new Date(diambilPada).toLocaleTimeString("id-ID", {
    timeZone: "Asia/Jakarta",
  });

  return <VenueListClient venues={items} waktuDiambil={waktuDiambil} />;
}

function CatalogSkeleton() {
  return (
    <div aria-busy="true" className="mt-2 animate-pulse">
      <p className="sr-only">Memuat daftar tempat…</p>
      <div className="h-5 w-56 rounded bg-[#eaf1ed]" />
      <div className="mt-8 rounded-2xl border border-[#dce8e2] bg-[#f1f7f3] p-5 sm:p-6">
        <div className="h-12 rounded-xl bg-white" />
        <div className="mt-5 h-4 w-32 rounded bg-[#dce8e2]" />
        <div className="mt-3 flex gap-2">
          <div className="h-10 w-20 rounded-full bg-[#dce8e2]" />
          <div className="h-10 w-28 rounded-full bg-[#eaf1ed]" />
          <div className="h-10 w-28 rounded-full bg-[#eaf1ed]" />
        </div>
      </div>
      <div className="mt-8 grid items-stretch gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3].map((item) => (
          <div
            key={item}
            className="min-h-72 rounded-2xl border border-[#dce8e2] bg-white p-6"
          />
        ))}
      </div>
    </div>
  );
}

export default function TempatPage() {
  return (
    <section className="mx-auto min-h-[70vh] max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="max-w-3xl">
        <p className="text-sm font-bold uppercase tracking-widest text-[#147d64]">
          Jelajahi fasilitas
        </p>

        <h1 className="mt-3 text-3xl font-bold tracking-tight text-[#163b32] sm:text-4xl">
          Cari tempat duduk
        </h1>

        <p className="mt-4 leading-7 text-[#61736d]">
          Temukan perpustakaan, ruang belajar, atau coworking space dan
          periksa ketersediaan kursinya.
        </p>

        <Suspense
          fallback={
            <p
              role="status"
              className="mt-4 flex min-h-[46px] items-center rounded-xl border border-[#dce8e2] bg-white px-4 py-3 text-sm text-[#61736d]"
            >
              Memuat suhu kampus…
            </p>
          }
        >
          <KartuCuaca />
        </Suspense>
      </div>

      <Suspense fallback={<CatalogSkeleton />}>
        <CatalogSection />
      </Suspense>
    </section>
  );
}
