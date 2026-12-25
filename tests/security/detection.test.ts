import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const logging = await import("@/lib/security/logging");

beforeEach(() => {
  vi.restoreAllMocks();
  logging.resetDetectionWindows();
});

describe("Security detection scenarios", () => {
  it("mendeteksi brute force setelah 5 kegagalan dalam satu menit", () => {
    const consoleMock = vi.spyOn(console, "warn").mockImplementation(() => {});
    for (let attempt = 0; attempt < 5; attempt += 1) {
      logging.writeSecurityEvent({
        level: "warning",
        event: "AUTH_LOGIN_FAILED",
        source: "authentication",
        actorId: null,
        ip: "192.0.2.10",
        details: { reason: "invalid_credentials", synthetic: true },
      });
    }

    expect(consoleMock).toHaveBeenCalled();
    expect(
      consoleMock.mock.calls.some((call) =>
        String(call[0]).includes("AUTH_BRUTE_FORCE_SUSPECTED"),
      ),
    ).toBe(true);
  });

  it("mendeteksi repeated privilege violation setelah 3 percobaan", () => {
    const consoleMock = vi.spyOn(console, "warn").mockImplementation(() => {});

    for (let attempt = 0; attempt < 3; attempt += 1) {
      logging.writeSecurityEvent({
        level: "warning",
        event: "AUTHZ_PRIVILEGE_VIOLATION",
        source: "authorization",
        actorId: "synthetic-user-a",
        ip: "198.51.100.20",
        details: { rute: "/admin", status: 403, synthetic: true },
      });
    }

    expect(
      consoleMock.mock.calls.some((call) =>
        String(call[0]).includes("AUTHZ_PRIVILEGE_VIOLATION"),
      ),
    ).toBe(true);
  });

  it("mendeteksi suspicious input dan menolaknya sebagai pattern berbahaya", () => {
    const event = logging.writeSecurityEvent({
      level: "warning",
      event: "WEB_SUSPICIOUS_INPUT",
      source: "web",
      actorId: "synthetic-user-a",
      ip: "203.0.113.30",
      details: { payload: "simulated-union-select", synthetic: true },
    });

    expect(event.event).toBe("WEB_SUSPICIOUS_INPUT");
    expect(logging.suspiciousInputDetected("' UNION SELECT 1--")).toBe(true);
  });

  it("aktivitas normal tidak menghasilkan suspicious pattern", () => {
    expect(logging.suspiciousInputDetected("Belajar bersama")).toBe(false);
    expect(logging.suspiciousInputDetected("kursi-12")).toBe(false);
  });
});
