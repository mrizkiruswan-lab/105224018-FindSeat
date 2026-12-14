import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { ambilSesi } = vi.hoisted(() => ({
  ambilSesi: vi.fn(),
}));

vi.mock("server-only", () => ({}));
vi.mock("@/lib/dal", () => ({ ambilSesi }));

const { prisma } = await import("@/lib/prisma");
const { ADMIN, A, B, bersihkanDataUji, buatDataUji } = await import(
  "../data-uji"
);
const { DELETE } = await import("@/app/api/v1/items/[id]/route");
const { GET } = await import("@/app/api/v1/pengguna/route");

const hapusItemSkenario = [
  { nama: "tanpa sesi ditolak", aktor: null, status: 401 },
  { nama: "pengguna B tidak dapat menghapus item A", aktor: "B", status: 404 },
  { nama: "pemilik A dapat menghapus itemnya", aktor: "A", status: 204 },
  { nama: "ADMIN dapat menghapus item A", aktor: "ADMIN", status: 204 },
] as const;

const daftarPenggunaSkenario = [
  { nama: "tanpa sesi ditolak", aktor: null, status: 401 },
  { nama: "PENGGUNA A ditolak", aktor: "A", status: 403 },
  { nama: "ADMIN dapat melihat daftar pengguna", aktor: "ADMIN", status: 200 },
] as const;

let dataUji: Awaited<ReturnType<typeof buatDataUji>>;

beforeEach(async () => {
  vi.clearAllMocks();
  dataUji = await buatDataUji();
});

afterEach(async () => {
  await bersihkanDataUji();
});

describe("DELETE /api/v1/items/[id]", () => {
  it.each(hapusItemSkenario)("$nama (HTTP $status)", async (skenario) => {
    const pengguna =
      skenario.aktor === null ? null : dataUji[skenario.aktor];
    ambilSesi.mockResolvedValue(pengguna);

    const response = await DELETE(
      new Request(`http://localhost/api/v1/items/${dataUji.itemA.id}`, {
        method: "DELETE",
      }),
      { params: Promise.resolve({ id: dataUji.itemA.id }) },
    );

    expect(response.status).toBe(skenario.status);
  });
});

describe("GET /api/v1/pengguna", () => {
  it.each(daftarPenggunaSkenario)("$nama (HTTP $status)", async (skenario) => {
    const pengguna =
      skenario.aktor === null ? null : dataUji[skenario.aktor];
    ambilSesi.mockResolvedValue(pengguna);

    const response = await GET(new Request("http://localhost/api/v1/pengguna"));

    expect(response.status).toBe(skenario.status);

    if (skenario.status === 200) {
      const users = await response.json();
      expect(users).toHaveLength(await prisma.user.count());
      expect(users.map((user: { email: string }) => user.email)).toEqual(
        expect.arrayContaining([A.email, B.email, ADMIN.email]),
      );
      expect(users.every((user: object) =>
        Object.keys(user).sort().join(",") === "email,id,name,role",
      )).toBe(true);
    }
  });
});
