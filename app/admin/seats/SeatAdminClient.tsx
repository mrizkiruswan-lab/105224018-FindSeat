"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  createSeat,
  updateSeat,
  deleteSeat,
} from "./actions/seat";

type Venue = {
  id: number;
  name: string;
};

type Seat = {
  id: number;
  number: number;
  status: "tersedia" | "digunakan" | "ditinggalkan";
  venueId: number;
  venueName: string;
  totalCheckIns: number;
};

type Props = {
  venues: Venue[];
  seats: Seat[];
};

const initialForm = {
  venueId: "",
  number: "",
  status: "tersedia",
};

const statusBadge: Record<Seat["status"], string> = {
  tersedia: "bg-[#eaff9d] text-[#1f2910]",
  digunakan: "bg-red-100 text-red-800",
  ditinggalkan: "bg-amber-100 text-amber-900",
};

export default function SeatAdminClient({ venues, seats }: Props) {
  const router = useRouter();

  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [message, setMessage] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  function handleChange(
    event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  }

  function handleEdit(seat: Seat) {
    setEditingId(seat.id);
    setForm({
      venueId: String(seat.venueId),
      number: String(seat.number),
      status: seat.status,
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
      formData.set("venueId", form.venueId);
      formData.set("number", form.number);
      formData.set("status", form.status);

      let result;
      if (editingId !== null) {
        formData.set("id", String(editingId));
        result = await updateSeat(formData);
      } else {
        result = await createSeat(formData);
      }

      setMessage(result.message);
      setIsSuccess(result.success);

      if (result.success) {
        setForm(initialForm);
        setEditingId(null);
        router.refresh();
      }
    } catch {
      setMessage("Terjadi kesalahan saat menyimpan data kursi.");
      setIsSuccess(false);
    } finally {
      setIsLoading(false);
    }
  }

  async function handleDelete(seat: Seat) {
    const confirmed = window.confirm(
      `Apakah Anda yakin ingin menghapus kursi ${seat.number} di ${seat.venueName}?`
    );
    if (!confirmed) return;

    setIsLoading(true);
    setMessage("");

    try {
      const formData = new FormData();
      formData.set("id", String(seat.id));
      const result = await deleteSeat(formData);

      setMessage(result.message);
      setIsSuccess(result.success);

      if (result.success) {
        if (editingId === seat.id) {
          setForm(initialForm);
          setEditingId(null);
        }
        router.refresh();
      }
    } catch {
      setMessage("Terjadi kesalahan saat menghapus kursi.");
      setIsSuccess(false);
    } finally {
      setIsLoading(false);
    }
  }

  const fieldClass =
    "min-h-12 w-full rounded-2xl border border-[#d0d0d0] bg-white px-4 py-3 text-base text-[#1a1a1a] focus:border-[#1a1a1a] focus:outline-none focus:ring-2 focus:ring-[#c6ef2e]";

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#5f5f5f]">
            Panel Pengawas
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-[#1a1a1a] sm:text-4xl">
            Kelola Kursi
          </h1>
          <p className="mt-2 text-[#5f5f5f]">
            Tambahkan, ubah status, dan pantau kursi pada setiap venue FindSeat.
          </p>
        </div>

        <nav aria-label="Navigasi admin" className="flex flex-wrap gap-2">
          <Link
            href="/admin/venues"
            className="inline-flex min-h-11 items-center rounded-full border border-[#d0d0d0] bg-white px-5 py-2 text-sm font-bold text-[#1a1a1a] transition hover:border-[#1a1a1a]"
          >
            Venue
          </Link>
          <Link
            href="/admin/seats"
            aria-current="page"
            className="inline-flex min-h-11 items-center rounded-full bg-[#1a1a1a] px-5 py-2 text-sm font-bold text-[#c6ef2e]"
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
        <section className="rounded-3xl border border-[#e4e4e4] bg-white p-6 sm:p-7 lg:col-span-4">
          <h2 className="text-xl font-bold text-[#1a1a1a]">
            {editingId !== null ? "Edit Kursi" : "Tambah Kursi"}
          </h2>

          {venues.length === 0 ? (
            <p className="mt-5 rounded-2xl bg-amber-50 p-4 text-sm text-amber-900">
              Belum ada Venue. Tambahkan Venue terlebih dahulu.
            </p>
          ) : (
            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="venueId"
                  className="mb-1.5 block text-sm font-bold text-[#1a1a1a]"
                >
                  Pilih Venue
                </label>
                <select
                  id="venueId"
                  name="venueId"
                  value={form.venueId}
                  onChange={handleChange}
                  required
                  className={fieldClass}
                >
                  <option value="">Pilih Venue</option>
                  {venues.map((venue) => (
                    <option key={venue.id} value={venue.id}>
                      {venue.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="number"
                  className="mb-1.5 block text-sm font-bold text-[#1a1a1a]"
                >
                  Nomor Kursi
                </label>
                <input
                  id="number"
                  type="number"
                  name="number"
                  min="1"
                  value={form.number}
                  onChange={handleChange}
                  placeholder="Contoh: 31"
                  required
                  className={fieldClass}
                />
              </div>

              <div>
                <label
                  htmlFor="status"
                  className="mb-1.5 block text-sm font-bold text-[#1a1a1a]"
                >
                  Status Kursi
                </label>
                <select
                  id="status"
                  name="status"
                  value={form.status}
                  onChange={handleChange}
                  required
                  className={fieldClass}
                >
                  <option value="tersedia">Tersedia</option>
                  <option value="digunakan">Digunakan</option>
                  <option value="ditinggalkan">Ditinggalkan</option>
                </select>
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
                      : "Tambah Kursi"}
                </button>

                {editingId !== null && (
                  <button
                    type="button"
                    onClick={resetForm}
                    disabled={isLoading}
                    className="min-h-12 rounded-full border border-[#d0d0d0] bg-white px-6 py-3 text-sm font-bold text-[#272727] hover:border-[#1a1a1a]"
                  >
                    Batal
                  </button>
                )}
              </div>
            </form>
          )}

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

        <section className="rounded-3xl border border-[#e4e4e4] bg-white p-6 sm:p-7 lg:col-span-8">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-xl font-bold text-[#1a1a1a]">
              Daftar Kursi
            </h2>
            <span className="rounded-full bg-[#1a1a1a] px-3 py-1 text-xs font-bold tabular-nums text-[#c6ef2e]">
              {seats.length} kursi
            </span>
          </div>

          {seats.length === 0 ? (
            <p className="mt-6 rounded-2xl bg-[#f2f2f2] p-6 text-sm text-[#5f5f5f]">
              Belum ada kursi yang terdaftar.
            </p>
          ) : (
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {seats.map((seat) => (
                <article
                  key={seat.id}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-[#e4e4e4] bg-[#fafafa] p-4 transition hover:border-[#1a1a1a]"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base font-bold tabular-nums text-[#1a1a1a]">
                        Kursi {String(seat.number).padStart(2, "0")}
                      </h3>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-bold capitalize ${statusBadge[seat.status]}`}
                      >
                        {seat.status}
                      </span>
                    </div>
                    <p className="mt-1 truncate text-xs text-[#5f5f5f]">
                      {seat.venueName} · {seat.totalCheckIns} riwayat
                    </p>
                  </div>

                  <div className="flex shrink-0 gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleEdit(seat)}
                      disabled={isLoading}
                      className="min-h-10 rounded-full border border-[#1a1a1a] bg-white px-3.5 py-1.5 text-xs font-bold text-[#1a1a1a] transition hover:bg-[#1a1a1a] hover:text-[#c6ef2e] disabled:opacity-50"
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDelete(seat)}
                      disabled={isLoading}
                      className="min-h-10 rounded-full bg-red-50 px-3.5 py-1.5 text-xs font-bold text-red-700 transition hover:bg-red-600 hover:text-white disabled:opacity-50"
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
