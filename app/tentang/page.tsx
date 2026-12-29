import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import BackButton from "@/components/BackButton";

export const metadata: Metadata = {
  title: "Tentang FindSeat",
  description:
    "Informasi lengkap mengenai FindSeat, sistem manajemen ketersediaan kursi dan verifikasi check-in QR code untuk ruang belajar publik.",
};

const capabilities = [
  {
    number: "01",
    title: "Informasi ketersediaan langsung",
    description:
      "Pengunjung dapat melihat status setiap kursi (tersedia, digunakan, atau ditinggalkan sementara) langsung dari basis data sebelum datang ke lokasi.",
  },
  {
    number: "02",
    title: "Bukti check-in QR code Ed25519",
    description:
      "Setiap proses check-in menghasilkan QR code unik yang ditandatangani secara digital dengan algoritma Ed25519 untuk mencegah pemalsuan bukti kursi.",
  },
  {
    number: "03",
    title: "Aturan temporary leave 1 jam",
    description:
      "Ketika pengunjung meninggalkan kursi sementara, pengawas memindai QR code untuk mengaktifkan batas waktu 1 jam. Jika terlampaui, QR code ditolak otomatis dan kursi kembali tersedia.",
  },
  {
    number: "04",
    title: "Kontrol berbasis peran",
    description:
      "Sistem memisahkan hak akses antara pengunjung dan admin pengawas. Seluruh tindakan pengelolaan venue, kursi, dan pemindaian status hanya dapat dijalankan oleh akun admin.",
  },
];

const roles = [
  {
    badge: "Pengunjung",
    title: "Akses cepat untuk belajar dan bekerja",
    points: [
      "Melihat daftar perpustakaan, ruang belajar, dan coworking space beserta jumlah kursi tersedia.",
      "Memilih kursi pada denah interaktif dan melakukan check-in dengan akun terdaftar.",
      "Menerima serta mengunduh QR code bukti check-in untuk ditunjukkan kepada pengawas.",
    ],
  },
  {
    badge: "Admin / Pengawas",
    title: "Pengawasan ruang yang terukur",
    points: [
      "Mengelola data lokasi (venue) dan konfigurasi kursi melalui panel admin.",
      "Memindai QR code pengunjung melalui kamera atau input ID pada halaman Scan QR.",
      "Memantau sisa waktu temporary leave serta menyelesaikan check-out sesuai prosedur.",
    ],
  },
];

export default function TentangPage() {
  return (
    <div id="konten" className="bg-[#fafafa]">
      <section className="relative overflow-hidden bg-[#1a1a1a] text-white">
        <Image
          src="/images/hero-library.jpg"
          alt="Suasana ruang perpustakaan modern dengan meja dan kursi belajar"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center opacity-35"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1a1a1a] via-[#1a1a1a]/80 to-[#1a1a1a]/60"
        />

        <div className="relative z-10 mx-auto max-w-7xl px-4 py-14 sm:px-6 md:py-20 lg:px-8">
          <div className="mb-8">
            <BackButton
              href="/"
              label="Kembali ke Beranda"
              className="!border-white/25 !bg-white/10 !text-white hover:!border-[#c6ef2e] hover:!bg-[#c6ef2e] hover:!text-[#1a1a1a]"
            />
          </div>

          <div className="max-w-3xl">
            <p className="text-xs font-bold uppercase tracking-wider text-[#c6ef2e]">
              Tentang FindSeat
            </p>
            <h1 className="mt-3 text-3xl font-bold leading-tight tracking-tight text-white sm:text-5xl">
              Sistem manajemen kursi yang tertib untuk ruang publik.
            </h1>
            <p className="mt-5 text-base leading-7 text-[#d4d4d4] sm:text-lg">
              FindSeat membantu pengunjung perpustakaan, ruang belajar, dan
              coworking space menemukan kursi yang tersedia sekaligus membantu
              pengawas menjaga penggunaan kursi tetap adil dan terverifikasi.
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <h2 className="text-2xl font-bold tracking-tight text-[#1a1a1a] sm:text-3xl">
              Mengapa FindSeat dibangun
            </h2>
            <p className="mt-4 leading-7 text-[#5f5f5f]">
              Di ruang belajar bersama, kursi sering kali terlihat penuh karena
              ditinggalkan tanpa batas waktu yang jelas. Pengunjung kesulitan
              memastikan kursi yang benar-benar kosong, sementara pengawas tidak
              memiliki pencatatan yang rapi.
            </p>
            <p className="mt-4 leading-7 text-[#5f5f5f]">
              FindSeat menyederhanakan alur tersebut dalam satu aplikasi web:
              pengunjung memilih kursi yang tersedia dan menerima QR code bukti
              check-in, sedangkan pengawas cukup memindai QR code untuk mencatat
              kepergian sementara maupun pengembalian kursi.
            </p>
          </div>

          <div className="perspective-stage lg:col-span-6">
            <div className="hero-card-3d relative aspect-[4/3] w-full overflow-hidden rounded-3xl border border-[#e4e4e4] bg-[#e4e4e4]">
              <Image
                src="/images/venue-perpustakaan.jpg"
                alt="Area baca perpustakaan kampus dengan meja kayu dan kursi belajar"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="bg-[#f2f2f2] py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-bold tracking-tight text-[#1a1a1a] sm:text-3xl">
              Kemampuan utama sistem
            </h2>
            <p className="mt-3 leading-7 text-[#5f5f5f]">
              Seluruh fitur berjalan langsung dengan penyimpanan data persisten
              dan pengamanan berbasis sesi.
            </p>
          </div>

          <div className="mt-10 grid gap-5 md:grid-cols-2">
            {capabilities.map((item) => (
              <article
                key={item.number}
                className="tilt-card-3d rounded-3xl border border-[#e4e4e4] bg-white p-7"
              >
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#1a1a1a] text-sm font-bold tabular-nums text-[#c6ef2e]">
                  {item.number}
                </span>
                <h3 className="mt-4 text-xl font-bold text-[#1a1a1a]">
                  {item.title}
                </h3>
                <p className="mt-2.5 leading-7 text-[#5f5f5f]">
                  {item.description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <h2 className="text-2xl font-bold tracking-tight text-[#1a1a1a] sm:text-3xl">
          Peran pengguna
        </h2>

        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {roles.map((role, index) => (
            <article
              key={role.badge}
              className={`rounded-3xl border p-7 ${
                index === 1
                  ? "border-[#1a1a1a] bg-[#1a1a1a] text-white"
                  : "border-[#e4e4e4] bg-white text-[#272727]"
              }`}
            >
              <span
                className={`inline-flex rounded-full px-3 py-1 text-xs font-bold ${
                  index === 1
                    ? "bg-[#c6ef2e] text-[#1a1a1a]"
                    : "bg-[#eaff9d] text-[#1f2910]"
                }`}
              >
                {role.badge}
              </span>
              <h3 className="mt-4 text-xl font-bold">{role.title}</h3>
              <ul
                className={`mt-4 space-y-3 text-sm leading-6 ${
                  index === 1 ? "text-[#d4d4d4]" : "text-[#5f5f5f]"
                }`}
              >
                {role.points.map((point) => (
                  <li key={point} className="flex items-start gap-2.5">
                    <span
                      aria-hidden="true"
                      className={`mt-2 h-1.5 w-1.5 shrink-0 rounded-full ${
                        index === 1 ? "bg-[#c6ef2e]" : "bg-[#1a1a1a]"
                      }`}
                    />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-[#1a1a1a] px-6 py-12 text-white sm:px-12">
          <h2 className="max-w-xl text-2xl font-bold tracking-tight sm:text-3xl">
            Mulai gunakan FindSeat sekarang
          </h2>
          <p className="mt-3 max-w-2xl leading-7 text-[#d4d4d4]">
            Jelajahi daftar ruang yang tersedia, pilih kursi pada denah, dan
            dapatkan bukti check-in QR code langsung dari akunmu.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              href="/tempat"
              className="btn-3d-lime inline-flex min-h-12 items-center rounded-full bg-[#c6ef2e] px-7 py-3 text-sm font-bold text-[#1a1a1a] hover:bg-[#b5dd22]"
            >
              Lihat Daftar Tempat
            </Link>
            <Link
              href="/masuk"
              className="inline-flex min-h-12 items-center rounded-full border border-white/30 px-7 py-3 text-sm font-semibold text-white transition hover:border-[#c6ef2e] hover:text-[#c6ef2e]"
            >
              Masuk ke Akun
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
