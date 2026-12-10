/**
 * Decorative line drawing of a heritage streetscape (church, bell tower,
 * bahay-na-bato houses). Purely ornamental — hidden from assistive tech.
 */
export function HeritageSkyline({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 640 160" fill="none" aria-hidden className={className} preserveAspectRatio="xMidYMax meet">
      <g stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" strokeLinecap="round">
        <path d="M0 158h640" />
        {/* bahay na bato, left */}
        <path d="M10 158v-46h70v46M4 112l41-20 41 20M10 132h70" />
        <path d="M18 120h12v10H18zM39 120h12v10H39zM60 120h12v10H60zM20 158v-16h10v16M58 158v-16h10v16" />
        {/* bell tower */}
        <path d="M110 158V70l14-14 14 14v88M124 56V40M119 45h10" />
        <path d="M116 86a8 8 0 0 1 16 0v10h-16zM116 116a8 8 0 0 1 16 0v10h-16zM106 100h36M106 130h36" />
        {/* church facade */}
        <path d="M142 158V92h18c0-26 22-44 56-44s56 18 56 44h18v66" />
        <path d="M216 48V30M210 36h12" />
        <circle cx="216" cy="82" r="9" />
        <path d="M198 158v-30a18 18 0 0 1 36 0v30M160 158v-22a8 8 0 0 1 16 0v22M256 158v-22a8 8 0 0 1 16 0v22M142 108h148" />
        {/* row houses */}
        <path d="M300 158v-52h80v52M294 106l46-22 46 22M300 128h80" />
        <path d="M310 114h14v10h-14zM333 114h14v10h-14zM356 114h14v10h-14zM312 158v-18h12v18M356 158v-18h12v18" />
        <path d="M392 158v-40h64v40M386 118l38-18 38 18M402 126h12v10h-12zM434 126h12v10h-12zM418 158v-14h12v14" />
        {/* capitol-style building */}
        <path d="M470 158v-44h150v44M466 114h158M480 114v44M500 114v44M520 114v44M570 114v44M590 114v44M610 114v44" />
        <path d="M528 114v-16h34v16M545 98V82a12 12 0 0 1 0 0M533 98c0-14 24-14 24 0M545 84v-8" />
      </g>
    </svg>
  );
}
