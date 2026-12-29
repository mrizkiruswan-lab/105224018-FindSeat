import { connection } from "next/server";
import { Suspense } from "react";
import { daftarVenuePublik } from "@/lib/layanan/venue";
import { requireAuth } from "@/lib/auth/authorization";
import BackButton from "@/components/BackButton";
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
      <div className="mb-6">
        <BackButton href="/" label="Kembali ke Beranda" />
      </div>

      <div className="max-w-3xl">
        <h1 className="text-3xl font-bold tracking-tight text-[#1a1a1a] sm:text-4xl">
          Cari tempat duduk
        </h1>

        <p className="mt-4 leading-7 text-[#5f5f5f]">
          Temukan perpustakaan, ruang belajar, atau coworking space dan
          periksa ketersediaan kursinya.
        </p>

        <Suspense
          fallback={
            <div
              role="status"
              className="mt-5 flex min-h-[76px] items-center rounded-2xl border border-[#e4e4e4] bg-white px-5 py-4 text-sm text-[#5f5f5f]"
            >
              Memuat cuaca sekitar kampus…
            </div>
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
