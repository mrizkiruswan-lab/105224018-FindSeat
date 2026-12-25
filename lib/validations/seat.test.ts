import { describe, expect, it } from "vitest";
import { seatIdSchema, seatSchema } from "@/lib/validations/seat";

describe("skema kursi", () => {
  it.each([
    {
      nama: "data kursi valid diterima",
      data: { venueId: "2", number: "5", status: "tersedia" },
      valid: true,
    },
    {
      nama: "venueId tidak positif ditolak",
      data: { venueId: 0, number: 5, status: "tersedia" },
      valid: false,
    },
    {
      nama: "nomor kursi negatif ditolak",
      data: { venueId: 1, number: -2, status: "digunakan" },
      valid: false,
    },
    {
      nama: "status di luar enum ditolak",
      data: { venueId: 1, number: 2, status: "rusak" },
      valid: false,
    },
  ])("$nama", ({ data, valid }) => {
    expect(seatSchema.safeParse(data).success).toBe(valid);
  });

  it("seatIdSchema memvalidasi ID positif dan menolak nol", () => {
    expect(seatIdSchema.parse("7")).toBe(7);
    expect(seatIdSchema.safeParse(0).success).toBe(false);
  });
});
