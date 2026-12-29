import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  signUpEmail: vi.fn(),
  signInEmail: vi.fn(),
  signOut: vi.fn(),
  headers: vi.fn(),
  redirect: vi.fn((url: string) => {
    throw new Error(`REDIRECT:${url}`);
  }),
  isAPIError: vi.fn(),
}));

vi.mock("@/lib/auth", () => ({
  auth: {
    api: {
      signUpEmail: mocks.signUpEmail,
      signInEmail: mocks.signInEmail,
      signOut: mocks.signOut,
    },
  },
}));
vi.mock("better-auth/api", () => ({
  isAPIError: mocks.isAPIError,
}));
vi.mock("next/headers", () => ({
  headers: mocks.headers,
}));
vi.mock("next/navigation", () => ({
  redirect: mocks.redirect,
}));

const { daftar, masuk, keluar } = await import("@/app/(auth)/actions");

beforeEach(() => {
  vi.clearAllMocks();
  mocks.headers.mockResolvedValue(new Headers());
  mocks.isAPIError.mockReturnValue(false);
});

describe("Server Action autentikasi", () => {
  it("daftar menolak data tidak valid tanpa memanggil Better Auth", async () => {
    const formData = new FormData();
    formData.set("name", "A");
    formData.set("email", "pengguna@uji.local");
    formData.set("password", "rahasia123");

    expect(await daftar({}, formData)).toEqual({
      pesan: "Nama minimal 2 karakter.",
    });
    expect(mocks.signUpEmail).not.toHaveBeenCalled();
  });

  it("daftar menangani APIError dengan pesan generik", async () => {
    const apiErr = new Error("Email exists");
    mocks.signUpEmail.mockRejectedValue(apiErr);
    mocks.isAPIError.mockReturnValue(true);

    const formData = new FormData();
    formData.set("name", "Pengguna Uji");
    formData.set("email", "PENGGUNA@UJI.LOCAL");
    formData.set("password", "rahasia123");

    expect(await daftar({}, formData)).toEqual({
      pesan: "Pendaftaran gagal. Periksa data dan coba kembali.",
    });
  });

  it("daftar meneruskan error tak terduga", async () => {
    const unexpected = new Error("DB offline");
    mocks.signUpEmail.mockRejectedValue(unexpected);
    mocks.isAPIError.mockReturnValue(false);

    const formData = new FormData();
    formData.set("name", "Pengguna Uji");
    formData.set("email", "pengguna@uji.local");
    formData.set("password", "rahasia123");

    await expect(daftar({}, formData)).rejects.toThrow("DB offline");
  });

  it("daftar berhasil menormalisasi email dan mengarahkan ke /", async () => {
    mocks.signUpEmail.mockResolvedValue({ user: { id: "u-1" } });

    const formData = new FormData();
    formData.set("name", "  Pengguna Uji  ");
    formData.set("email", "PENGGUNA@UJI.LOCAL");
    formData.set("password", "rahasia123");

    await expect(daftar({}, formData)).rejects.toThrow("REDIRECT:/");
    expect(mocks.signUpEmail).toHaveBeenCalledWith({
      body: {
        name: "Pengguna Uji",
        email: "pengguna@uji.local",
        password: "rahasia123",
      },
      headers: expect.any(Headers),
    });
  });

  it("masuk menolak format tidak valid tanpa memanggil Better Auth", async () => {
    const formData = new FormData();
    formData.set("email", "bukan-email");
    formData.set("password", "123");

    expect(await masuk({}, formData)).toEqual({
      pesan: "Email atau kata sandi salah.",
    });
    expect(mocks.signInEmail).not.toHaveBeenCalled();
  });

  it("masuk menangani APIError dengan pesan generik", async () => {
    mocks.signInEmail.mockRejectedValue(new Error("Invalid credentials"));
    mocks.isAPIError.mockReturnValue(true);

    const formData = new FormData();
    formData.set("email", "pengguna@uji.local");
    formData.set("password", "salah12345");

    expect(await masuk({}, formData)).toEqual({
      pesan: "Email atau kata sandi salah.",
    });
  });

  it("masuk meneruskan error tak terduga", async () => {
    mocks.signInEmail.mockRejectedValue(new Error("Network down"));
    mocks.isAPIError.mockReturnValue(false);

    const formData = new FormData();
    formData.set("email", "pengguna@uji.local");
    formData.set("password", "rahasia123");

    await expect(masuk({}, formData)).rejects.toThrow("Network down");
  });

  it("masuk berhasil mengarahkan pengguna biasa ke /", async () => {
    mocks.signInEmail.mockResolvedValue({ user: { id: "u-1", role: "PENGGUNA" } });

    const formData = new FormData();
    formData.set("email", "pengguna@uji.local");
    formData.set("password", "rahasia123");

    await expect(masuk({}, formData)).rejects.toThrow("REDIRECT:/");
  });

  it("masuk berhasil mengarahkan ADMIN ke /admin/venues", async () => {
    mocks.signInEmail.mockResolvedValue({ user: { id: "a-1", role: "ADMIN" } });

    const formData = new FormData();
    formData.set("email", "admin@uji.local");
    formData.set("password", "rahasia123");

    await expect(masuk({}, formData)).rejects.toThrow("REDIRECT:/admin/venues");
  });

  it("keluar memanggil signOut dan mengarahkan ke /masuk", async () => {
    mocks.signOut.mockResolvedValue({});

    await expect(keluar()).rejects.toThrow("REDIRECT:/masuk");
    expect(mocks.signOut).toHaveBeenCalledWith({
      headers: expect.any(Headers),
    });
  });
});
