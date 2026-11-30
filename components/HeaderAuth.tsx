
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { auth } from "@/auth";
import LogoutButton from "@/components/LogoutButton";

async function AuthContent() {
  await connection();

  const session = await auth();

  if (!session?.user) {
    return (
      <Link
        href="/login"
        className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
      >
        Login
      </Link>
    );
  }

  return <LogoutButton />;
}

export default function HeaderAuth() {
  return (
    <Suspense fallback={null}>
      <AuthContent />
    </Suspense>
  );
}
