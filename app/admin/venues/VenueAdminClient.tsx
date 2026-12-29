"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  createVenue,
  updateVenue,
  deleteVenue,
} from "./actions/venue";

type Venue = {
  id: number;
  slug: string;
  name: string;
  category: string;
  location: string;
  description: string;
  totalSeats: number;
};

type VenueAdminClientProps = {
  venues: Venue[];
};

const initialForm = {
  name: "",
  slug: "",
  category: "",
  location: "",
  description: "",
};

export default function VenueAdminClient({
  venues,
}: VenueAdminClientProps) {
  const router = useRouter();

  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [message, setMessage] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  function handleChange(
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  }

  function handleEdit(venue: Venue) {
    setEditingId(venue.id);
    setForm({
      name: venue.name,
      slug: venue.slug,
      category: venue.category,
      location: venue.location,
      description: venue.description,
    });
    setMessage("");
    setIsSuccess(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function resetForm() {
    setForm(initialForm);
    setEditingId(null);
    setMessage("");
    setIsSuccess(false);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsLoading(true);
    setMessage("");

    try {
      const formData = new FormData();
      formData.set("name", form.name);
      formData.set("slug", form.slug);
      formData.set("category", form.category);
      formData.set("location", form.location);
      formData.set("description", form.description);

      let result;
      if (editingId !== null) {
        formData.set("id", String(editingId));
        result = await updateVenue(formData);
      } else {
        result = await createVenue(formData);
      }

      setMessage(result.message);
      setIsSuccess(result.success);

      if (result.success) {
        setForm(initialForm);
        setEditingId(null);
        router.refresh();
      }
    } catch {
      setMessage("Terjadi kesalahan saat menyimpan Venue.");
      setIsSuccess(false);
    } finally {
      setIsLoading(false);
    }
  }

  async function handleDelete(id: number, name: string) {
    const confirmed = window.confirm(
      `Apakah Anda yakin ingin menghapus Venue "${name}"?`
    );
    if (!confirmed) return;

    setIsLoading(true);
    setMessage("");

    try {
      const formData = new FormData();
      formData.set("id", String(id));
      const result = await deleteVenue(formData);

      setMessage(result.message);
      setIsSuccess(result.success);

      if (result.success) {
        if (editingId === id) {
          setForm(initialForm);
          setEditingId(null);
        }
        router.refresh();
      }
    } catch {
      setMessage("Terjadi kesalahan saat menghapus Venue.");
      setIsSuccess(false);
    } finally {
      setIsLoading(false);
    }
  }

  const inputClass =
    "min-h-12 w-full rounded-2xl border border-[#d0d0d0] bg-white px-4 py-3 text-base text-[#1a1a1a] placeholder:text-[#5f5f5f] focus:border-[#1a1a1a] focus:outline-none focus:ring-2 focus:ring-[#c6ef2e]";

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#5f5f5f]">
            Panel Pengawas
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-[#1a1a1a] sm:text-4xl">
            Kelola Venue
          </h1>
          <p className="mt-2 text-[#5f5f5f]">
            Tambahkan, ubah, dan kelola lokasi tempat duduk pada FindSeat.
          </p>
        </div>

        <nav aria-label="Navigasi admin" className="flex flex-wrap gap-2">
          <Link
            href="/admin/venues"
            aria-current="page"
            className="inline-flex min-h-11 items-center rounded-full bg-[#1a1a1a] px-5 py-2 text-sm font-bold text-[#c6ef2e]"
          >
            Venue
          </Link>
          <Link
            href="/admin/seats"
            className="inline-flex min-h-11 items-center rounded-full border border-[#d0d0d0] bg-white px-5 py-2 text-sm font-bold text-[#1a1a1a] transition hover:border-[#1a1a1a]"
          >
            Kursi
          </Link>
          <Link
            href="/admin/scan"
            className="btn-3d-lime inline-flex min-h-11 items-center rounded-full bg-[#c6ef2e] px-5 py-2 text-sm font-bold text-[#1a1a1a] hover:bg-[#b5dd22]"
          >
            Scan QR
          </Link>
        </nav>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        <section className="rounded-3xl border border-[#e4e4e4] bg-white p-6 sm:p-7 lg:col-span-5">
          <h2 className="text-xl font-bold text-[#1a1a1a]">
            {editingId !== null ? "Edit Venue" : "Tambah Venue"}
          </h2>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label
                htmlFor="venue-name"
                className="mb-1.5 block text-sm font-bold text-[#1a1a1a]"
              >
                Nama tempat
              </label>
              <input
                id="venue-name"
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Contoh: Perpustakaan Kampus"
                required
                className={inputClass}
              />
            </div>

            <div>
              <label
                htmlFor="venue-slug"
                className="mb-1.5 block text-sm font-bold text-[#1a1a1a]"
              >
                Slug URL
              </label>
              <input
                id="venue-slug"
                type="text"
                name="slug"
                value={form.slug}
                onChange={handleChange}
                placeholder="Contoh: perpustakaan-kampus"
                required
                className={inputClass}
              />
            </div>

            <div>
              <label
                htmlFor="venue-category"
                className="mb-1.5 block text-sm font-bold text-[#1a1a1a]"
              >
                Kategori
              </label>
              <input
                id="venue-category"
                type="text"
                name="category"
                value={form.category}
                onChange={handleChange}
                placeholder="Contoh: Perpustakaan"
                required
                className={inputClass}
              />
            </div>

            <div>
              <label
                htmlFor="venue-location"
                className="mb-1.5 block text-sm font-bold text-[#1a1a1a]"
              >
                Lokasi
              </label>
              <input
                id="venue-location"
                type="text"
                name="location"
                value={form.location}
                onChange={handleChange}
                placeholder="Contoh: Gedung A lantai 2"
                required
                className={inputClass}
              />
            </div>

            <div>
              <label
                htmlFor="venue-description"
                className="mb-1.5 block text-sm font-bold text-[#1a1a1a]"
              >
                Deskripsi
              </label>
              <textarea
                id="venue-description"
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Deskripsi singkat fasilitas"
                required
                rows={3}
                className="w-full rounded-2xl border border-[#d0d0d0] bg-white px-4 py-3 text-base text-[#1a1a1a] placeholder:text-[#5f5f5f] focus:border-[#1a1a1a] focus:outline-none focus:ring-2 focus:ring-[#c6ef2e]"
              />
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="submit"
                disabled={isLoading}
                className="btn-3d-lime min-h-12 flex-1 rounded-full bg-[#c6ef2e] px-6 py-3 text-sm font-bold text-[#1a1a1a] hover:bg-[#b5dd22] disabled:opacity-50"
              >
                {isLoading
                  ? "Memproses..."
                  : editingId !== null
                    ? "Simpan Perubahan"
                    : "Tambah Venue"}
              </button>

              {editingId !== null && (
                <button
                  type="button"
                  onClick={resetForm}
                  disabled={isLoading}
                  className="min-h-12 rounded-full border border-[#d0d0d0] bg-white px-6 py-3 text-sm font-bold text-[#272727] hover:border-[#1a1a1a]"
                >
                  Batal Edit
                </button>
              )}
            </div>
          </form>

          {message && (
            <p
              role="status"
              className={`mt-5 rounded-2xl p-4 text-sm font-medium ${
                isSuccess
                  ? "bg-[#eaff9d] text-[#1f2910]"
                  : "bg-red-50 text-red-700"
              }`}
            >
              {message}
            </p>
          )}
        </section>

        <section className="rounded-3xl border border-[#e4e4e4] bg-white p-6 sm:p-7 lg:col-span-7">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-xl font-bold text-[#1a1a1a]">
              Daftar Venue
            </h2>
            <span className="rounded-full bg-[#1a1a1a] px-3 py-1 text-xs font-bold tabular-nums text-[#c6ef2e]">
              {venues.length} lokasi
            </span>
          </div>

          {venues.length === 0 ? (
            <p className="mt-6 rounded-2xl bg-[#f2f2f2] p-6 text-sm text-[#5f5f5f]">
              Belum ada Venue yang terdaftar. Tambahkan lokasi pertama melalui
              formulir di samping.
            </p>
          ) : (
            <div className="mt-5 space-y-4">
              {venues.map((venue) => (
                <article
                  key={venue.id}
                  className="flex flex-col justify-between gap-4 rounded-2xl border border-[#e4e4e4] bg-[#fafafa] p-5 transition hover:border-[#1a1a1a] sm:flex-row sm:items-center"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-[#eaff9d] px-2.5 py-0.5 text-xs font-bold text-[#1f2910]">
                        {venue.category}
                      </span>
                      <span className="text-xs font-semibold tabular-nums text-[#5f5f5f]">
                        {venue.totalSeats} kursi
                      </span>
                    </div>
                    <h3 className="mt-2 text-lg font-bold text-[#1a1a1a]">
                      {venue.name}
                    </h3>
                    <p className="mt-1 text-sm text-[#5f5f5f]">
                      {venue.location} · Slug: {venue.slug}
                    </p>
                  </div>

                  <div className="flex shrink-0 gap-2">
                    <button
                      type="button"
                      onClick={() => handleEdit(venue)}
                      disabled={isLoading}
                      className="min-h-11 rounded-full border border-[#1a1a1a] bg-white px-5 py-2 text-sm font-bold text-[#1a1a1a] transition hover:bg-[#1a1a1a] hover:text-[#c6ef2e] disabled:opacity-50"
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDelete(venue.id, venue.name)}
                      disabled={isLoading}
                      className="min-h-11 rounded-full bg-red-50 px-5 py-2 text-sm font-bold text-red-700 transition hover:bg-red-600 hover:text-white disabled:opacity-50"
                    >
                      Hapus
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
