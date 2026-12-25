import "server-only";
import { writeSecurityEvent } from "@/lib/security/logging";

type Jenis =
  | "akses_ditolak"
  | "login_gagal"
  | "login_berhasil"
  | "akses_tidak_auth";
type Nilai = string | number;

export function catatKejadian(jenis: Jenis, data: Record<string, Nilai>) {
  const event =
    jenis === "login_gagal"
      ? "AUTH_LOGIN_FAILED"
      : jenis === "login_berhasil"
        ? "AUTH_LOGIN_SUCCEEDED"
        : jenis === "akses_tidak_auth"
          ? "ACCESS_DENIED"
          : "AUTHZ_PRIVILEGE_VIOLATION";

  writeSecurityEvent({
    level: jenis === "login_gagal" || jenis === "akses_ditolak" ? "warning" : "info",
    event,
    source:
      jenis === "login_gagal" || jenis === "login_berhasil"
        ? "authentication"
        : "authorization",
    actorId: data.userId ? String(data.userId) : null,
    ip: typeof data.ip === "string" ? data.ip : "REDACTED",
    details: {
      ...data,
      email: typeof data.email === "string" ? samarkanEmail(data.email) : null,
    },
  });
}

export function samarkanEmail(email: string): string {
  const [local, domain, ...extra] = email.split("@");

  if (!domain || extra.length > 0) {
    return "[email-tidak-valid]";
  }

  return `${local.slice(0, 1)}***@${domain}`;
}
