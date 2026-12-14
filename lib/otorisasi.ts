export type Peran = "PENGGUNA" | "ADMIN";

export type Pengguna = {
  id: string;
  peran: Peran;
};

export type Izin =
  | "item:buat"
  | "item:kelola-semua"
  | "pengguna:lihat"
  | "pengguna:ubah-peran";

export const IZIN: Record<Izin, readonly Peran[]> = {
  "item:buat": ["PENGGUNA", "ADMIN"],
  "item:kelola-semua": ["ADMIN"],
  "pengguna:lihat": ["ADMIN"],
  "pengguna:ubah-peran": ["ADMIN"],
};

export function boleh(peran: Peran, izin: Izin): boolean {
  return IZIN[izin]?.includes(peran) ?? false;
}

export function cakupanItem(pengguna: Pengguna) {
  return boleh(pengguna.peran, "item:kelola-semua")
    ? {}
    : { pemilikId: pengguna.id };
}
