import { z } from "zod";

export const kategoriItem = [
  "Perlengkapan",
  "Elektronik",
  "Alat Tulis",
] as const;

export const itemSchema = z.strictObject({
  judul: z.string().trim().min(3, "Judul item minimal 3 karakter.").max(100),
  kategori: z.enum(kategoriItem),
});

export type ItemInput = z.infer<typeof itemSchema>;
