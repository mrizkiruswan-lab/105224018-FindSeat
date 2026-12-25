import { redirect } from "next/navigation";
import { auth } from "@/auth";
import FormMasuk from "./form-masuk";

export const instant = false;

export default async function HalamanMasuk() {
  const session = await auth();

  if (session?.user) {
    redirect("/dasbor");
  }

  return (
    <section className="mx-auto my-12 w-full max-w-md rounded-2xl border border-[#dce8e2] bg-white p-8 shadow-sm">
      <h1 className="mb-2 text-3xl font-bold text-[#163b32]">Masuk FindSeat</h1>
      <p className="mb-6 text-sm text-gray-600">
        Masuk menggunakan akun FindSeat Anda.
      </p>
      <FormMasuk />
    </section>
  );
}
