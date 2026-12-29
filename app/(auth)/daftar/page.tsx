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
    <section className="mx-auto my-12 w-full max-w-lg rounded-3xl border border-[#e4e4e4] bg-white p-8">
      <div className="mb-7 text-center">
        <h1 className="text-3xl font-bold tracking-tight text-[#1a1a1a]">
          Buat akun FindSeat
        </h1>
        <p className="mt-2 text-[#5f5f5f]">
          Daftar untuk mulai menemukan tempat duduk.
        </p>
      </div>
      <FormDaftar />
    </section>
  );
}
