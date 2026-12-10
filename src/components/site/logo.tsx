import Link from "next/link";

/** Original line-art mark: a stone church facade with its bell tower. Not an official seal. */
export function LogoMark({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 56 48" fill="none" aria-hidden className={className}>
      <g stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round">
        {/* bell tower */}
        <path d="M6 46V18l5-5 5 5v28" />
        <path d="M11 13V7M9 9h4" />
        <path d="M8.5 24h5M8.5 32h5" />
        <path d="M9.5 21a1.5 1.5 0 0 1 3 0v2h-3zM9.5 29a1.5 1.5 0 0 1 3 0v2h-3z" />
        {/* facade */}
        <path d="M16 46V24h4c0-6 4-11 13-11s13 5 13 11h4v22" />
        <path d="M33 13V8M31 10h4" />
        <circle cx="33" cy="22" r="2.6" />
        <path d="M28 46V36a5 5 0 0 1 10 0v10" />
        <path d="M20.5 46v-7a2.5 2.5 0 0 1 5 0v7M40.5 46v-7a2.5 2.5 0 0 1 5 0v7" />
        <path d="M16 29h34" />
        <path d="M2 46h52" />
      </g>
    </svg>
  );
}

type LogoProps = { tone?: "dark" | "light"; className?: string; onClick?: () => void };

export function Logo({ tone = "dark", className = "", onClick }: LogoProps) {
  const light = tone === "light";
  return (
    <Link href="/" onClick={onClick} className={`flex items-center gap-3 ${className}`} aria-label="Discover Malolos — home">
      <LogoMark className={`h-10 w-12 shrink-0 ${light ? "text-white" : "text-teal"}`} />
      <span className="flex flex-col leading-none">
        <span className={`text-[10px] font-semibold uppercase tracking-[0.32em] ${light ? "text-gold" : "text-gold-deep"}`}>
          Discover
        </span>
        <span className={`font-serif text-2xl tracking-wide ${light ? "text-white" : "text-teal"}`}>Malolos</span>
      </span>
    </Link>
  );
}
