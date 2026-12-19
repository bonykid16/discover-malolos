"use client";

import { useEffect, useRef } from "react";

/** Splits text into word spans numbered from `from`, so FocusHeading can stagger them. */
export function Words({ text, from = 0 }: { text: string; from?: number }) {
  const words = text.split(" ");
  return words.map((w, i) => (
    <span key={i}>
      <span className="fw inline-block" style={{ "--i": from + i } as React.CSSProperties}>
        {w}
      </span>
      {i < words.length - 1 ? " " : null}
    </span>
  ));
}

/**
 * A section heading whose words sharpen out of a soft blur, one by one, the first time it
 * scrolls into view (the same motion as the hero line). Headings already on screen, visitors
 * who reduce motion, and visitors without JavaScript simply see the heading.
 */
export function FocusHeading({ id, className = "", children }: { id?: string; className?: string; children: React.ReactNode }) {
  const ref = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (el.getBoundingClientRect().top < window.innerHeight) return;
    el.classList.add("is-waiting");
    const io = new IntersectionObserver(
      ([en]) => {
        if (!en.isIntersecting) return;
        io.disconnect();
        el.classList.replace("is-waiting", "is-in");
      },
      { rootMargin: "0px 0px -15% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <h2 ref={ref} id={id} className={`focus-heading ${className}`}>
      {children}
    </h2>
  );
}
