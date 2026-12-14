import { redirect } from "next/navigation";
import { auth } from "@/auth";
import FormDaftar from "./form-daftar";

export const instant = false;

export default async function HalamanDaftar() {
  const session = await auth();

  if (session?.user) {
    redirect("/dasbor");
  }

  return (
    <section className="mx-auto my-12 w-full max-w-lg rounded-2xl border border-[#dce8e2] bg-white p-8 shadow-sm">
      <div className="mb-7 text-center">
        <h1 className="text-3xl font-bold text-[#163b32]">Buat akun FindSeat</h1>
        <p className="mt-2 text-gray-600">
          Daftar untuk mulai menemukan tempat duduk.
        </p>
      </div>
      <FormDaftar />
    </section>
  );
}
