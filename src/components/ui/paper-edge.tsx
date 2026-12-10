/**
 * A torn paper edge: sits at the bottom of a section and is filled with the
 * next section's colour (set it with a text-* class).
 */
export function PaperEdge({ className = "", flip = false }: { className?: string; flip?: boolean }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 1200 40"
      preserveAspectRatio="none"
      className={`pointer-events-none ${flip ? "rotate-180" : ""} ${className}`}
    >
      <path
        fill="currentColor"
        d="M0 22 L38 18 L71 24 L104 15 L150 21 L188 13 L231 19 L262 12 L309 20 L344 16 L389 23 L421 14 L466 18 L503 11 L547 19 L586 15 L620 22 L667 13 L702 18 L748 10 L785 17 L829 14 L862 21 L907 12 L944 19 L983 15 L1021 22 L1060 13 L1102 18 L1139 11 L1172 17 L1200 14 L1200 40 L0 40 Z"
      />
    </svg>
  );
}
