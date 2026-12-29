"use server";

import { isAPIError } from "better-auth/api";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { auth } from "@/lib/auth";

const SkemaDaftar = z.object({
  name: z.string().trim().min(2, "Nama minimal 2 karakter.").max(100),
  email: z.email().transform((email) => email.trim().toLowerCase()),
  password: z.string().min(8).max(128),
});

const SkemaMasuk = SkemaDaftar.pick({
  email: true,
  password: true,
});

type HasilAksi = {
  pesan?: string;
};

export async function daftar(
  _hasilSebelumnya: HasilAksi,
  formData: FormData,
): Promise<HasilAksi> {
  const hasilValidasi = SkemaDaftar.safeParse(
    Object.fromEntries(formData.entries()),
  );

  if (!hasilValidasi.success) {
    return {
      pesan: hasilValidasi.error.issues[0]?.message ?? "Data pendaftaran tidak valid.",
    };
  }

  try {
    await auth.api.signUpEmail({
      body: hasilValidasi.data,
      headers: await headers(),
    });
  } catch (error) {
    if (isAPIError(error)) {
      return { pesan: "Pendaftaran gagal. Periksa data dan coba kembali." };
    }

    throw error;
  }

  redirect("/");
}

export async function masuk(
  _hasilSebelumnya: HasilAksi,
  formData: FormData,
): Promise<HasilAksi> {
  const hasilValidasi = SkemaMasuk.safeParse(
    Object.fromEntries(formData.entries()),
  );

  if (!hasilValidasi.success) {
    return { pesan: "Email atau kata sandi salah." };
  }

  let tujuan = "/";

  try {
    const result = await auth.api.signInEmail({
      body: hasilValidasi.data,
      headers: await headers(),
    });
    const role = (result as { user?: { role?: string | null } } | null)?.user
      ?.role;
    if (role === "ADMIN") {
      tujuan = "/admin/venues";
    }
  } catch (error) {
    if (isAPIError(error)) {
      return { pesan: "Email atau kata sandi salah." };
    }

    throw error;
  }

  redirect(tujuan);
}

export async function keluar(): Promise<void> {
  await auth.api.signOut({
    headers: await headers(),
  });

  redirect("/masuk");
}
