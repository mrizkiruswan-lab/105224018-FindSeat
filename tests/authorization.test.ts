import { describe, expect, it } from "vitest";
import { boleh, cakupanItem } from "../lib/otorisasi";

describe("otorisasi dan cakupan Item", () => {
  it("menerapkan izin berdasarkan prinsip deny-by-default", () => {
    expect(boleh("PENGGUNA", "item:buat")).toBe(true);
    expect(boleh("PENGGUNA", "item:kelola-semua")).toBe(false);
    expect(boleh("PENGGUNA", "pengguna:lihat")).toBe(false);
    expect(boleh("PENGGUNA", "pengguna:ubah-peran")).toBe(false);

    expect(boleh("ADMIN", "item:buat")).toBe(true);
    expect(boleh("ADMIN", "item:kelola-semua")).toBe(true);
    expect(boleh("ADMIN", "pengguna:lihat")).toBe(true);
    expect(boleh("ADMIN", "pengguna:ubah-peran")).toBe(true);
  });

  it("membatasi pengguna biasa ke item miliknya dan memberi admin cakupan global", () => {
    expect(cakupanItem({ id: "pengguna-1", peran: "PENGGUNA" })).toEqual({
      pemilikId: "pengguna-1",
    });
    expect(cakupanItem({ id: "admin-1", peran: "ADMIN" })).toEqual({});
  });
});
