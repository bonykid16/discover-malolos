import Link from "next/link";
import type { CSSProperties } from "react";

/* Strokes of the mark, in the order they are drawn when the logo animates. */
export const MARK_STROKES = [
  "M2 46h52", // ground
  "M6 46V18l5-5 5 5v28", // bell tower
  "M16 46V24h4c0-6 4-11 13-11s13 5 13 11h4v22", // facade
  "M16 29h34",
  "M28 46V36a5 5 0 0 1 10 0v10", // main door
  "M20.5 46v-7a2.5 2.5 0 0 1 5 0v7",
  "M40.5 46v-7a2.5 2.5 0 0 1 5 0v7",
  "M8.5 24h5M8.5 32h5",
  "M9.5 21a1.5 1.5 0 0 1 3 0v2h-3zM9.5 29a1.5 1.5 0 0 1 3 0v2h-3z", // tower windows
  "M11 13V7M9 9h4", // crosses
  "M33 13V8M31 10h4",
];

const delay = (seconds: number) => ({ "--d": `${seconds}s` }) as CSSProperties;

/** Original line-art mark: a stone church facade with its bell tower. Not an official seal. */
function MarkStrokes() {
  return (
    <g fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round">
      {MARK_STROKES.map((d, i) => (
        <path key={d} d={d} pathLength={1} className="logo-line" style={delay(i * 0.13)} />
      ))}
      <circle cx="33" cy="22" r="2.6" pathLength={1} className="logo-line" style={delay(1.35)} />
    </g>
  );
}

type LogoProps = { tone?: "dark" | "light"; animate?: boolean; className?: string; onClick?: () => void };

/**
 * Mark and wordmark in one SVG, so the whole logo can draw itself in line art.
 * With `animate`, it plays once when the component mounts (the header, on page load);
 * visitors who prefer reduced motion get the finished logo.
 */
export function Logo({ tone = "dark", animate = false, className = "", onClick }: LogoProps) {
  const light = tone === "light";
  return (
    <Link href="/" onClick={onClick} className={`flex items-center ${className}`} aria-label="Discover Malolos — home">
      <svg
        viewBox="0 4 174 52"
        aria-hidden
        className={`h-[46px] w-auto overflow-visible ${light ? "text-white" : "text-teal"} ${animate ? "logo-draw" : ""}`}
      >
        <MarkStrokes />
        <text
          x="66" y="24"
          className={`logo-text fill-current stroke-current ${light ? "text-gold" : "text-gold-deep"}`}
          style={{ ...delay(1.1), "--t": "1s", fontFamily: "var(--font-sans)", fontWeight: 600, fontSize: 10.5, letterSpacing: 3.6 } as CSSProperties}
        >
          DISCOVER
        </text>
        <text
          x="65" y="49"
          className="logo-text fill-current stroke-current"
          style={{ ...delay(1.5), "--t": "1.9s", fontFamily: "var(--font-serif)", fontWeight: 500, fontSize: 27, letterSpacing: 0.6 } as CSSProperties}
        >
          Malolos
        </text>
      </svg>
    </Link>
  );
}
