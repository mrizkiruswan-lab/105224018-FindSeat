import Image from "next/image";
import Link from "next/link";

const features = [
  {
    number: "01",
    title: "Cek ketersediaan kursi",
    description:
      "Ketahui kursi yang tersedia, sedang digunakan, atau ditinggalkan sementara sebelum berangkat.",
  },
  {
    number: "02",
    title: "Check-in dengan QR code",
    description:
      "Pilih posisi duduk pada denah dan dapatkan QR code terverifikasi Ed25519 untuk dipindai pengawas.",
  },
  {
    number: "03",
    title: "Batas temporary leave 1 jam",
    description:
      "Saat meninggalkan kursi sementara, timer berjalan otomatis. Lewat 1 jam, QR code ditolak dan kursi kembali tersedia.",
  },
];

const venues = [
  {
    name: "Perpustakaan Kampus",
    category: "Perpustakaan",
    location: "Area belajar mahasiswa",
    image: "/images/venue-perpustakaan.jpg",
    available: 12,
    total: 30,
  },
  {
    name: "Ruang Belajar Bersama",
    category: "Ruang belajar",
    location: "Gedung fasilitas mahasiswa",
    image: "/images/venue-ruang-belajar.jpg",
    available: 8,
    total: 20,
  },
  {
    name: "Coworking Space",
    category: "Coworking",
    location: "Area kerja bersama",
    image: "/images/venue-coworking.jpg",
    available: 15,
    total: 24,
  },
];

export default function Home() {
  return (
    <>
      <section className="relative overflow-hidden bg-[#1a1a1a] text-white">
        <Image
          src="/images/hero-library.jpg"
          alt="Interior perpustakaan modern dengan deretan meja dan kursi belajar"
          fill
          priority
          fetchPriority="high"
          sizes="100vw"
          className="object-cover object-center opacity-45"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#1a1a1a]/95 via-[#1a1a1a]/80 to-[#1a1a1a]/55"
        />
        <div className="relative z-10 mx-auto grid max-w-7xl gap-12 px-4 py-16 sm:px-6 md:grid-cols-12 md:items-center md:py-24 lg:px-8">
          <div className="md:col-span-7">
            <h1 className="max-w-2xl text-4xl font-bold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-6xl">
              Temukan tempat duduk yang tepat{" "}
              <span className="text-[#c6ef2e]">untukmu.</span>
            </h1>

            <p className="mt-6 max-w-lg text-base leading-7 text-[#d4d4d4] sm:text-lg">
              Cari ruang belajar, perpustakaan, atau coworking space. Pilih
              kursi dari denah, check-in dengan QR code, dan kelola waktu
              meninggalkan kursi secara tertib.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/tempat"
                className="btn-3d-lime inline-flex min-h-12 items-center justify-center rounded-full bg-[#c6ef2e] px-7 py-3 text-sm font-bold text-[#1a1a1a] hover:bg-[#b5dd22]"
              >
                Cari Tempat Duduk
              </Link>

              <a
                href="#cara-kerja"
                className="inline-flex min-h-12 items-center justify-center rounded-full border border-white/30 bg-transparent px-7 py-3 text-sm font-semibold text-white transition hover:border-[#c6ef2e] hover:text-[#c6ef2e]"
              >
                Cara Kerja
              </a>
            </div>
          </div>

          <div className="perspective-stage md:col-span-5">
          <div
            className="hero-card-3d rounded-3xl border border-white/15 bg-[#272727] p-5 sm:p-7"
            aria-label="Ilustrasi denah kursi"
          >
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#d4d4d4]">
                  Contoh denah
                </p>
                <h2 className="mt-1 text-xl font-bold text-white">
                  Ruang Belajar A
                </h2>
              </div>
              <span className="rounded-full bg-[#c6ef2e] px-3 py-1 text-xs font-bold text-[#1a1a1a]">
                Simulasi
              </span>
            </div>

            <div className="mt-6 grid grid-cols-4 gap-3">
              {Array.from({ length: 12 }, (_, index) => {
                const occupied = [1, 4, 7, 10].includes(index);
                const temporary = [5, 9].includes(index);

                return (
                  <div
                    key={index}
                    className={`seat-key-3d flex aspect-square items-center justify-center rounded-xl border text-sm font-bold tabular-nums ${
                      occupied
                        ? "border-red-400/50 bg-red-950/60 text-red-200"
                        : temporary
                          ? "border-amber-300/60 bg-amber-950/60 text-amber-200"
                          : "border-[#c6ef2e]/70 bg-[#c6ef2e] text-[#1a1a1a]"
                    }`}
                    aria-label={`Kursi ${index + 1}: ${
                      occupied
                        ? "digunakan"
                        : temporary
                          ? "sementara ditinggalkan"
                          : "tersedia"
                    }`}
                  >
                    {String(index + 1).padStart(2, "0")}
                  </div>
                );
              })}
            </div>

            <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-xs text-[#d4d4d4]">
              <span className="flex items-center gap-2">
                <span
                  className="h-3 w-3 rounded-sm bg-[#c6ef2e]"
                  aria-hidden="true"
                />
                Tersedia
              </span>
              <span className="flex items-center gap-2">
                <span
                  className="h-3 w-3 rounded-sm bg-red-400"
                  aria-hidden="true"
                />
                Digunakan
              </span>
              <span className="flex items-center gap-2">
                <span
                  className="h-3 w-3 rounded-sm bg-amber-300"
                  aria-hidden="true"
                />
                Ditinggalkan
              </span>
            </div>

            <p className="mt-4 rounded-xl bg-black/30 p-3 text-xs leading-5 text-[#d4d4d4]">
              Status kursi di atas merupakan data simulasi untuk demonstrasi
              antarmuka, bukan ketersediaan kursi secara langsung.
            </p>
          </div>
          </div>
        </div>
      </section>

      <section
        id="cara-kerja"
        className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8"
      >
        <div className="max-w-2xl">
          <h2 className="text-3xl font-bold tracking-tight text-[#1a1a1a] sm:text-4xl">
            Alur penggunaan FindSeat
          </h2>
          <p className="mt-4 leading-7 text-[#5f5f5f]">
            Dirancang agar pengunjung dan pengawas mengelola penggunaan kursi
            secara jelas dan tertib.
          </p>
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {features.map((feature, index) => (
            <article
              key={feature.number}
              className={`rounded-3xl border p-7 ${
                index === 1
                  ? "border-[#1a1a1a] bg-[#1a1a1a] text-white"
                  : "border-[#e4e4e4] bg-white text-[#272727]"
              }`}
            >
              <span
                className={`inline-flex h-10 w-10 items-center justify-center rounded-full text-sm font-bold tabular-nums ${
                  index === 1
                    ? "bg-[#c6ef2e] text-[#1a1a1a]"
                    : "bg-[#f2f2f2] text-[#1a1a1a]"
                }`}
              >
                {feature.number}
              </span>
              <h3 className="mt-5 text-xl font-bold">{feature.title}</h3>
              <p
                className={`mt-3 leading-7 ${
                  index === 1 ? "text-[#d4d4d4]" : "text-[#5f5f5f]"
                }`}
              >
                {feature.description}
              </p>
            </article>
          ))}
        </div>
      </section>

      <section className="relative overflow-hidden bg-[#111111] py-20 text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-32 right-0 h-96 w-96 rounded-full bg-[#c6ef2e]/10 blur-3xl"
        />
        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#c6ef2e]">
                Pilihan lokasi
              </p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl">
                Pilihan ruang belajar
              </h2>
              <p className="mt-2 text-[#d4d4d4]">
                Masuk untuk melihat ketersediaan kursi secara langsung.
              </p>
            </div>

            <Link
              href="/tempat"
              className="btn-3d-lime inline-flex min-h-11 items-center rounded-full bg-[#c6ef2e] px-6 py-2 text-sm font-bold text-[#1a1a1a] hover:bg-[#b5dd22]"
            >
              Lihat semua tempat
            </Link>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {venues.map((venue) => {
              const pct = Math.round((venue.available / venue.total) * 100);
              return (
                <article
                  key={venue.name}
                  className="tilt-card-3d group overflow-hidden rounded-3xl border border-white/10 bg-[#1d1d1d] hover:border-[#c6ef2e]/60"
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#272727]">
                    <Image
                      src={venue.image}
                      alt={`Suasana kursi dan ruangan di ${venue.name}`}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1d1d1d] via-transparent to-transparent"
                    />
                    <span className="absolute left-4 top-4 inline-flex rounded-full bg-[#c6ef2e] px-3 py-1 text-xs font-bold text-[#1a1a1a]">
                      {venue.category}
                    </span>
                  </div>

                  <div className="p-6">
                    <h3 className="text-xl font-bold text-white">
                      {venue.name}
                    </h3>

                    <p className="mt-1.5 text-sm text-[#d4d4d4]">
                      {venue.location}
                    </p>

                    <div className="mt-5 rounded-2xl border border-white/10 bg-[#141414] p-4">
                      <div className="flex items-baseline justify-between gap-2">
                        <p className="text-2xl font-bold tabular-nums text-[#c6ef2e]">
                          {venue.available}
                          <span className="ml-1.5 text-sm font-medium text-[#d4d4d4]">
                            / {venue.total} kursi
                          </span>
                        </p>
                        <span className="text-xs font-bold tabular-nums text-[#d4d4d4]">
                          {pct}% kosong
                        </span>
                      </div>

                      <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-white/10">
                        <div
                          className="h-full rounded-full bg-[#c6ef2e] transition-all duration-500"
                          style={{ width: `${pct}%` }}
                        />
                      </div>

                      <p className="mt-2.5 text-xs text-[#b5b5b5]">
                        Contoh data tampilan awal
                      </p>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-[#1a1a1a] px-6 py-12 text-white sm:px-12">
          <h2 className="max-w-xl text-3xl font-bold tracking-tight sm:text-4xl">
            Siap memilih tempat dudukmu?
          </h2>
          <p className="mt-3 max-w-2xl leading-7 text-[#d4d4d4]">
            Masuk ke akun FindSeat untuk melihat status kursi terbaru, melakukan
            check-in, dan menyimpan bukti QR code.
          </p>
          <Link
            href="/tempat"
            className="mt-7 inline-flex min-h-12 items-center rounded-full bg-[#c6ef2e] px-7 py-3 text-sm font-bold text-[#1a1a1a] transition hover:bg-[#b5dd22]"
          >
            Jelajahi Tempat
          </Link>
        </div>
      </section>
    </>
  );
}
