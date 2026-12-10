import { connection } from "next/server";
import { Suspense } from "react";
import { daftarVenuePublik } from "@/lib/layanan/venue";
import KartuCuaca from "@/components/KartuCuaca";
import VenueListClient from "./VenueListClient";

export const instant = false;

export default async function TempatPage() {
  await connection();

  const { items, diambilPada } = await daftarVenuePublik();
  const waktuDiambil = new Date(diambilPada).toLocaleTimeString("id-ID", {
    timeZone: "Asia/Jakarta",
  });

  return (
    <VenueListClient
      venues={items}
      waktuDiambil={waktuDiambil}
    >
      <Suspense
        fallback={
          <p role="status" className="mt-4 text-sm text-[#61736d]">
            Memuat suhu kampus…
          </p>
        }
      >
        <KartuCuaca />
      </Suspense>
    </VenueListClient>
  );
}
