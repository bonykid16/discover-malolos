"use client";

import { useEffect, useState } from "react";
import { MARK_STROKES } from "@/components/site/logo";
import { BUILT } from "./scroll-world";

/** The church from the logo, in line art. */
function Church({ className }: { className: string }) {
  return (
    <svg viewBox="0 4 56 44" aria-hidden className={`block size-full ${className}`}>
      <g fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" strokeLinecap="round">
        {MARK_STROKES.map((d) => (
          <path key={d} d={d} />
        ))}
        <circle cx="33" cy="22" r="2.6" className="text-gold" />
      </g>
    </svg>
  );
}

/**
 * Covers the homepage while the 3D church is built. The number is real: ScrollWorld reports each finished part
 * of the scene, and the church in the logo rises from the ground at the same pace. It leaves once the first frame is on screen,
 * or by itself (see `.loading-screen` in globals.css) if the scripts never arrive.
 */
export function LoadingScreen() {
  const [share, setShare] = useState(0);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (done) return;
    const onBuilt = (e: Event) => {
      const p = (e as CustomEvent<number>).detail;
      setShare((s) => Math.max(s, p));
      // A moment to see the finished drawing before it clears.
      if (p >= 1) timer = window.setTimeout(() => setDone(true), 420);
    };
    let timer = 0;
    addEventListener(BUILT, onBuilt);
    return () => {
      clearTimeout(timer);
      removeEventListener(BUILT, onBuilt);
    };
  }, [done]);

  const percent = Math.round(share * 100);
  // Building the scene keeps the browser busy, and only transforms stay smooth meanwhile. The window over the
  // drawing slides up while the drawing inside slides down by as much, so the church stands still as it appears.
  const rise = "transition-transform duration-500 ease-out motion-reduce:transition-none";
  const hidden = (1 - share) * 100;

  return (
    <div
      data-loading={done ? undefined : ""}
      className={`loading-screen fixed inset-0 z-[70] flex items-center justify-center bg-cream transition-[opacity,visibility] duration-[800ms] ease-out ${
        done ? "pointer-events-none invisible opacity-0" : ""
      }`}
    >
      <noscript>
        <style>{".loading-screen{display:none}"}</style>
      </noscript>
      <div
        role="progressbar"
        aria-label="Loading the 3D church"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        className="w-[min(420px,74vw)] text-center"
      >
        <div className="relative mx-auto h-[88px] w-[112px]">
          <Church className="text-teal opacity-15" />
          <div className={`absolute inset-0 overflow-hidden ${rise}`} style={{ transform: `translateY(${hidden}%)` }}>
            <div className={`size-full ${rise}`} style={{ transform: `translateY(${-hidden}%)` }}>
              <Church className="text-teal" />
            </div>
          </div>
        </div>
        <p className="mt-6 text-xs tracking-[0.32em] text-muted">Malolos, Bulacan</p>
        <div className="mt-5 h-px overflow-hidden bg-teal/15">
          <div
            className="h-full origin-left bg-teal transition-transform duration-[350ms] ease-linear motion-reduce:transition-none"
            style={{ transform: `scaleX(${share})` }}
          />
        </div>
        <p className="mt-3 flex justify-between text-[13px] text-muted">
          <span>Raising Barasoain Church</span>
          <span className="tabular-nums text-teal">{percent}%</span>
        </p>
      </div>
    </div>
  );
}
