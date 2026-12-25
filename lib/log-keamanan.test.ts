import { beforeEach, describe, expect, it, vi } from "vitest";

const writeSecurityEvent = vi.hoisted(() => vi.fn());

vi.mock("server-only", () => ({}));
vi.mock("@/lib/security/logging", () => ({ writeSecurityEvent }));

const { catatKejadian, samarkanEmail } = await import("@/lib/log-keamanan");

beforeEach(() => {
  vi.clearAllMocks();
});

describe("log keamanan", () => {
  it.each([
    ["pengguna@uji.local", "p***@uji.local"],
    ["a@domain.id", "a***@domain.id"],
    ["tanpa-at", "[email-tidak-valid]"],
    ["a@b@c.com", "[email-tidak-valid]"],
  ])("samarkanEmail(%s) -> %s", (input, expected) => {
    expect(samarkanEmail(input)).toBe(expected);
  });

  it("mencatat login_gagal sebagai warning autentikasi dengan email tersamar", () => {
    catatKejadian("login_gagal", {
      email: "budi@uji.local",
      rute: "/sign-in/email",
    });

    expect(writeSecurityEvent).toHaveBeenCalledWith({
      level: "warning",
      event: "AUTH_LOGIN_FAILED",
      source: "authentication",
      actorId: null,
      ip: "REDACTED",
      details: {
        email: "b***@uji.local",
        rute: "/sign-in/email",
      },
    });
  });

  it("mencatat login_berhasil sebagai info autentikasi", () => {
    catatKejadian("login_berhasil", {
      email: "ani@uji.local",
      ip: "127.0.0.1",
    });

    expect(writeSecurityEvent).toHaveBeenCalledWith({
      level: "info",
      event: "AUTH_LOGIN_SUCCEEDED",
      source: "authentication",
      actorId: null,
      ip: "127.0.0.1",
      details: {
        email: "a***@uji.local",
        ip: "127.0.0.1",
      },
    });
  });

  it("mencatat akses_ditolak dan akses_tidak_auth pada sumber authorization", () => {
    catatKejadian("akses_ditolak", { userId: "u-1", itemId: "c123" });
    catatKejadian("akses_tidak_auth", { rute: "/api/v1/items" });

    expect(writeSecurityEvent).toHaveBeenNthCalledWith(1, {
      level: "warning",
      event: "AUTHZ_PRIVILEGE_VIOLATION",
      source: "authorization",
      actorId: "u-1",
      ip: "REDACTED",
      details: {
        userId: "u-1",
        itemId: "c123",
        email: null,
      },
    });
    expect(writeSecurityEvent).toHaveBeenNthCalledWith(2, {
      level: "info",
      event: "ACCESS_DENIED",
      source: "authorization",
      actorId: null,
      ip: "REDACTED",
      details: {
        rute: "/api/v1/items",
        email: null,
      },
    });
  });
});
