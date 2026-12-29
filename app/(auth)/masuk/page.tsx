import { redirect } from "next/navigation";
import { auth } from "@/auth";
import FormMasuk from "./form-masuk";

export const instant = false;

export default async function HalamanMasuk() {
  const session = await auth();

  if (session?.user) {
    redirect(session.user.role === "ADMIN" ? "/admin/venues" : "/");
  }

  return (
    <section className="mx-auto my-12 w-full max-w-md rounded-3xl border border-[#e4e4e4] bg-white p-8">
      <h1 className="mb-2 text-3xl font-bold tracking-tight text-[#1a1a1a]">
        Masuk FindSeat
      </h1>
      <p className="mb-6 text-sm text-[#5f5f5f]">
        Masuk menggunakan akun FindSeat Anda.
      </p>
      <FormMasuk />
    </section>
  );
}
