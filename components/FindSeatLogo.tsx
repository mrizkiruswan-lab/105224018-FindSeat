type FindSeatLogoProps = {
  size?: number;
  variant?: "dark" | "light";
  showTagline?: boolean;
};

export default function FindSeatLogo({
  size = 44,
  variant = "dark",
  showTagline = false,
}: FindSeatLogoProps) {
  const isDark = variant === "dark";

  return (
    <span className="logo-group inline-flex items-center gap-3">
      <svg
        aria-hidden="true"
        width={size}
        height={size}
        viewBox="0 0 48 48"
        fill="none"
        className="logo-mark shrink-0 rounded-xl"
      >
        <rect width="48" height="48" rx="12" fill="#c6ef2e" />
        {/* Stylised minimalist seat + location pin silhouette */}
        <path
          d="M15 13C15 11.3431 16.3431 10 18 10H30C31.6569 10 33 11.3431 33 13V23H15V13Z"
          fill="#1a1a1a"
        />
        <rect x="11" y="25" width="26" height="5" rx="2.5" fill="#1a1a1a" />
        <rect x="14" y="30" width="4" height="9" rx="2" fill="#1a1a1a" />
        <rect x="30" y="30" width="4" height="9" rx="2" fill="#1a1a1a" />
        {/* Subtle live availability dot cutout on backrest */}
        <circle cx="24" cy="16.5" r="3" fill="#c6ef2e" />
      </svg>

      <span className="leading-tight">
        <span
          className={`block font-[var(--font-heading)] text-lg font-extrabold tracking-tight sm:text-xl ${
            isDark ? "text-white" : "text-[#1a1a1a]"
          }`}
        >
          Find
          <span className={isDark ? "text-[#c6ef2e]" : "text-[#4f6400]"}>
            Seat
          </span>
        </span>
        {showTagline && (
          <span
            className={`block text-xs sm:text-sm ${
              isDark ? "text-[#d4d4d4]" : "text-[#5f5f5f]"
            }`}
          >
            Temukan tempat dudukmu
          </span>
        )}
      </span>
    </span>
  );
}
