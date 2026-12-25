import { z } from "zod";

export const checkInCreateSchema = z.object({
  seatId: z.coerce
    .number()
    .int()
    .positive("ID kursi tidak valid."),
});

export const checkInPatchSchema = z
  .object({
    checkedOut: z
      .literal(true, "Nilai checkedOut harus true.")
      .optional(),
  })
  .refine((value) => value.checkedOut === true, {
    message: "Setidaknya checkedOut: true harus dikirim.",
  });

export const checkInListQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(50).default(10),
});

export const checkInIdSchema = z.coerce
  .number()
  .int()
  .positive("ID CheckIn tidak valid.");
