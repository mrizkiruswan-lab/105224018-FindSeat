import { existsSync } from "node:fs";
import { resolve } from "node:path";

function cekDatabaseUji(): boolean {
  if (!existsSync(resolve(process.cwd(), ".env.test"))) {
    console.error("Berkas .env.test tidak ditemukan.");
    return false;
  }

  const databaseUrl = process.env.DATABASE_URL;

  if (!databaseUrl) {
    console.error("DATABASE_URL tidak tersedia.");
    return false;
  }

  let databaseName: string;

  try {
    databaseName = decodeURIComponent(new URL(databaseUrl).pathname.replace(/^\/+/, ""));
  } catch {
    console.error("DATABASE_URL tidak valid.");
    return false;
  }

  if (!databaseName.includes("_uji")) {
    console.error("Operasi database uji hanya diizinkan pada nama yang mengandung _uji.");
    return false;
  }

  return true;
}

if (!cekDatabaseUji()) {
  process.exitCode = 1;
} else {
  console.log("Database uji aman untuk operasi uji.");
}
