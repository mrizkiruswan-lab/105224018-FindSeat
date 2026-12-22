import "server-only";

type Jenis = "akses_ditolak" | "login_gagal";
type Nilai = string | number;

export function catatKejadian(jenis: Jenis, data: Record<string, Nilai>) {
  console.warn(
    JSON.stringify({ waktu: new Date().toISOString(), jenis, ...data }),
  );
}

export function samarkanEmail(email: string): string {
  const [local, domain, ...extra] = email.split("@");

  if (!domain || extra.length > 0) {
    return "[email-tidak-valid]";
  }

  return `${local.slice(0, 1)}***@${domain}`;
}
