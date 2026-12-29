"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

type BackButtonProps = {
  href?: string;
  label?: string;
  className?: string;
};

export default function BackButton({
  href,
  label = "Kembali",
  className = "",
}: BackButtonProps) {
  const router = useRouter();
  const baseClass = `inline-flex min-h-11 items-center gap-2 rounded-full border border-[#d0d0d0] bg-white px-5 py-2 text-sm font-bold text-[#1a1a1a] transition hover:border-[#1a1a1a] hover:bg-[#1a1a1a] hover:text-[#c6ef2e] ${className}`;

  const icon = (
    <svg
      aria-hidden="true"
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M15 18l-6-6 6-6" />
    </svg>
  );

  if (href) {
    return (
      <Link href={href} className={baseClass}>
        {icon}
        <span>{label}</span>
      </Link>
    );
  }

  return (
    <button
      type="button"
      onClick={() => router.back()}
      className={baseClass}
    >
      {icon}
      <span>{label}</span>
    </button>
  );
}
