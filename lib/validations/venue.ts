
import { z } from "zod";

export const venueSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(3, "Slug minimal 3 karakter")
    .max(100, "Slug maksimal 100 karakter")
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      "Slug hanya boleh berisi huruf kecil, angka, dan tanda hubung",
    ),
  name: z.string().trim().min(3, "Nama Venue minimal 3 karakter").max(100),
  category: z.string().trim().min(2, "Kategori wajib diisi").max(50),
  location: z.string().trim().min(3, "Lokasi wajib diisi").max(150),
  description: z
    .string()
    .trim()
    .min(10, "Deskripsi minimal 10 karakter")
    .max(1000),
});

export const venueCreateSchema = venueSchema;

export const venuePatchSchema = venueSchema
  .partial()
  .refine((value) => Object.keys(value).length > 0, {
    message: "Minimal satu field Venue harus dikirim.",
  });

export const venueListQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(50).default(10),
  category: z.string().trim().min(1).max(50).optional(),
});

export const venueIdSchema = z.coerce
  .number()
  .int()
  .positive("ID Venue tidak valid")
  .max(2_147_483_647, "ID Venue di luar rentang Int");

export type VenueInput = z.infer<typeof venueSchema>;
export type VenueCreateInput = z.infer<typeof venueCreateSchema>;
export type VenuePatchInput = z.infer<typeof venuePatchSchema>;
export type VenueListQuery = z.infer<typeof venueListQuerySchema>;
