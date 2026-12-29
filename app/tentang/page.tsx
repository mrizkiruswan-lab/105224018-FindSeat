
import type { Metadata } from "next";
import BackButton from "@/components/BackButton";

export const metadata: Metadata = {
  title: "Tentang FindSeat",
  description:
    "Informasi mengenai FindSeat, platform pencarian dan pemilihan kursi di tempat umum.",
};

export default function TentangPage() {
  return (
    <section
      id="konten"
      className="mx-auto max-w-3xl px-4 py-12 sm:px-6"
    >
      <div className="mb-6">
        <BackButton href="/" label="Kembali ke Beranda" />
      </div>

      <h1 className="text-3xl font-bold tracking-tight text-[#1a1a1a] sm:text-4xl">
        Tentang FindSeat
      </h1>

      <div className="mt-6 space-y-4 rounded-3xl border border-[#e4e4e4] bg-white p-6 leading-7 text-[#272727] sm:p-8">
        <p>
          FindSeat merupakan platform berbasis web yang membantu pengguna
          menemukan tempat dan mengetahui ketersediaan kursi di perpustakaan,
          ruang belajar, coworking space, dan tempat umum lainnya.
        </p>

        <p className="text-[#5f5f5f]">
          Pengguna dapat melihat informasi tempat, memilih kursi yang tersedia,
          mendapatkan QR code check-in terverifikasi Ed25519, serta menggunakan
          alur temporary leave dengan batas waktu 1 jam yang diawasi oleh admin.
        </p>
      </div>
    </section>
  );
}
