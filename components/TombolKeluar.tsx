import { keluar } from "@/app/(auth)/actions";

export default function TombolKeluar() {
  return (
    <form action={keluar}>
      <button
        type="submit"
        className="inline-flex min-h-11 items-center justify-center rounded-full border border-white/30 px-5 py-2 text-sm font-semibold text-white transition hover:border-[#c6ef2e] hover:text-[#c6ef2e]"
      >
        Keluar
      </button>
    </form>
  );
}
