"use client";

import { ChevronLeft, ChevronRight, Search } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { Photo } from "@/lib/types";
import { openBook, type Book } from "./page-turn";

export type AlbumPage = {
  key: string;
  photo: Photo;
  year: string;
  title: string;
  text: string;
  holder: string;
  /** Whether the page is a drawing made from the photograph, rather than the thing itself. */
  drawn: boolean;
};

/** An open spread as drawn, and with the photograph itself in the same place. Phones get a layout of their own. */
const pictures = (key: string, narrow: boolean) => {
  const base = `/images/album/${key}-${narrow ? "narrow" : "wide"}`;
  return { drawn: `${base}-drawn.webp`, real: `${base}-real.webp` };
};

const ZOOM = 1.7;
const round = "inline-flex size-12 items-center justify-center rounded-full border border-teal/25 bg-cream text-teal transition-colors hover:bg-teal hover:text-white disabled:opacity-40";

/** A sketchbook drawn from old photographs. Drag, tap or use the buttons to turn a page; the glass shows the photograph beneath. */
export function OldAlbum({ pages }: { pages: AlbumPage[] }) {
  const frameRef = useRef<HTMLDivElement>(null);
  const bookRef = useRef<HTMLDivElement>(null);
  const tiltRef = useRef<HTMLDivElement>(null);
  const loupeRef = useRef<HTMLDivElement>(null);
  const book = useRef<Book | null>(null);
  const showing = useRef(0);
  const redraw = useRef(() => {});
  const [index, setIndex] = useState(0);
  const [spreads, setSpreads] = useState<{ drawn: string; real: string }[]>([]);
  const [glass, setGlass] = useState(false);
  const shove = useRef<(dir: 1 | -1 | 0) => void>(() => {});

  useEffect(() => {
    const frame = frameRef.current!;
    const narrow = window.matchMedia("(max-width: 767px)");
    let run = 0;
    let riffled = false;
    let opening = false;
    let seen: IntersectionObserver | undefined;
    let rest = 0;
    let stopWaiting = () => {};

    const build = async () => {
      const mine = ++run;
      const made = pages.map((p) => pictures(p.key, narrow.matches));
      // Decoded off the main thread, before the book is needed.
      await Promise.all(
        made.map((m) => {
          const img = new Image();
          img.src = m.drawn;
          return img.decode();
        }),
      );
      if (mine !== run) return;
      book.current?.dispose();
      setSpreads(made);
      setIndex(0);
      book.current = openBook(bookRef.current!, made.map((m) => m.drawn), {
        reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
        onTurn: setIndex,
        onMoving: (dir) => {
          shove.current(dir);
          // The glass is laid on the book once the riffle is over.
          if (dir === 0 && opening) {
            opening = false;
            setGlass(true);
          }
        },
      });
      if (narrow.matches || !matchMedia("(pointer: fine)").matches) return;
      if (riffled || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return setGlass(true);
      // The first time the book is in view and the page has stopped scrolling, it riffles through its pages.
      let inView = false;
      const wait = () => {
        clearTimeout(rest);
        if (!inView) return;
        rest = window.setTimeout(() => {
          riffled = opening = true;
          stopWaiting();
          book.current?.riffle();
        }, 260);
      };
      stopWaiting = () => {
        clearTimeout(rest);
        seen?.disconnect();
        removeEventListener("scroll", wait);
      };
      seen = new IntersectionObserver(
        ([e]) => {
          inView = e.isIntersecting;
          wait();
        },
        { threshold: 0.85 },
      );
      seen.observe(bookRef.current!);
      addEventListener("scroll", wait, { passive: true });
    };
    const start = () => {
      stopWaiting();
      void build().catch((err) => console.warn("The album could not be opened.", err));
    };

    // The pictures are fetched well before the album is reached.
    const near = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        near.disconnect();
        start();
        narrow.addEventListener("change", start);
      },
      { rootMargin: "2400px" },
    );
    near.observe(frame);
    return () => {
      run++;
      near.disconnect();
      stopWaiting();
      narrow.removeEventListener("change", start);
      book.current?.dispose();
      book.current = null;
    };
  }, [pages]);

  // The book leans a little towards the cursor, as if it were being looked at from there.
  useEffect(() => {
    const tilt = tiltRef.current!;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || !matchMedia("(pointer: fine)").matches) return;
    const now = { x: 0, y: 0 };
    const goal = { x: 0, y: 0 };
    let raf = 0;
    const run = () => {
      now.x += (goal.x - now.x) * 0.14;
      now.y += (goal.y - now.y) * 0.14;
      const there = Math.abs(goal.x - now.x) + Math.abs(goal.y - now.y) < 0.004;
      if (there) Object.assign(now, goal);
      // Exactly flat at rest, so the drawings are at their sharpest.
      tilt.style.transform = now.x || now.y ? `rotateX(${now.x.toFixed(3)}deg) rotateY(${now.y.toFixed(3)}deg)` : "";
      raf = there ? 0 : requestAnimationFrame(run);
    };
    const lean = (x: number, y: number) => {
      goal.x = x;
      goal.y = y;
      raf ||= requestAnimationFrame(run);
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch" || e.buttons) return; // held still while a page is being turned
      const r = frameRef.current!.getBoundingClientRect();
      if (e.clientY < r.top - 60 || e.clientY > r.bottom + 60) return lean(0, 0);
      const clamp = (v: number) => Math.max(-1, Math.min(1, v));
      lean(-4.5 * clamp((e.clientY - (r.top + r.height * 0.42)) / (r.height * 0.7)), 7 * clamp((e.clientX - (r.left + r.width / 2)) / (r.width * 0.62)));
    };
    const rest = () => lean(0, 0);
    addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", rest);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", rest);
    };
  }, []);

  // The glass: a round window on an enlarged copy of the spread. It lies on the book and stays where it is put.
  useEffect(() => {
    const loupe = loupeRef.current;
    if (!glass || !loupe) return;
    const el = bookRef.current!;
    const lens = loupe.querySelector("canvas")!;
    const g = lens.getContext("2d")!;
    // The photographs are opened off the main thread, so neither scrolling nor a page turn waits for them.
    const photographs: ImageBitmap[] = [];
    let closed = false;
    const narrow = matchMedia("(max-width: 767px)").matches;
    const at = narrow ? { x: 0.74, y: 0.45 } : { x: 1, y: 0.62 }; // shares of the book
    let home = { ...at };
    let raf = 0;
    const place = () => {
      const across = Math.min(262, Math.max(144, el.offsetWidth * 0.235));
      loupe.style.width = loupe.style.height = `${across}px`;
      const [w, h] = [el.offsetWidth, el.offsetHeight];
      loupe.style.transform = `translate(${at.x * w - across / 2}px, ${at.y * h - across / 2}px)`;
      const size = Math.round(lens.clientWidth * Math.min(2, devicePixelRatio));
      if (lens.width !== size) lens.width = lens.height = size;
      g.fillStyle = "#f1ece0";
      g.fillRect(0, 0, size, size);
      const picture = photographs[showing.current];
      if (!picture) return;
      const k = (size / lens.clientWidth) * ZOOM;
      g.imageSmoothingQuality = "high";
      g.drawImage(picture, size / 2 - at.x * w * k, size / 2 - at.y * h * k, w * k, h * k);
    };
    redraw.current = place;
    // A turning leaf pushes the glass out of its way; afterwards it slides back to where it was put.
    shove.current = (dir) => {
      const goal = dir === 0 ? home : { x: narrow ? (dir > 0 ? 0.56 : 0.94) : dir > 0 ? 0 : 1, y: narrow ? 0.9 : 0.62 };
      cancelAnimationFrame(raf);
      const run = () => {
        at.x += (goal.x - at.x) * 0.17;
        at.y += (goal.y - at.y) * 0.17;
        place();
        if (Math.abs(goal.x - at.x) + Math.abs(goal.y - at.y) > 0.002) raf = requestAnimationFrame(run);
      };
      raf = requestAnimationFrame(run);
    };
    let held: { x: number; y: number } | null = null;
    const down = (e: PointerEvent) => {
      cancelAnimationFrame(raf);
      held = { x: e.clientX - at.x * el.offsetWidth, y: e.clientY - at.y * el.offsetHeight };
      loupe.setPointerCapture(e.pointerId);
    };
    const move = (e: PointerEvent) => {
      if (!held) return;
      at.x = Math.max(-0.05, Math.min(1.05, (e.clientX - held.x) / el.offsetWidth));
      at.y = Math.max(-0.05, Math.min(1.05, (e.clientY - held.y) / el.offsetHeight));
      place();
    };
    const up = () => {
      if (held) home = { ...at };
      held = null;
    };
    place();
    void (async () => {
      const first = showing.current;
      for (const i of spreads.map((_, n) => (n + first) % spreads.length)) {
        const picture = await createImageBitmap(await (await fetch(spreads[i].real)).blob());
        if (closed) return picture.close();
        photographs[i] = picture;
        if (i === showing.current) place();
      }
    })().catch((err) => console.warn("A photograph could not be opened.", err));
    loupe.addEventListener("pointerdown", down);
    loupe.addEventListener("pointermove", move);
    loupe.addEventListener("pointerup", up);
    loupe.addEventListener("pointercancel", up);
    addEventListener("resize", place);
    return () => {
      closed = true;
      photographs.forEach((p) => p.close());
      redraw.current = () => {};
      cancelAnimationFrame(raf);
      shove.current = () => {};
      loupe.removeEventListener("pointerdown", down);
      loupe.removeEventListener("pointermove", move);
      loupe.removeEventListener("pointerup", up);
      loupe.removeEventListener("pointercancel", up);
      removeEventListener("resize", place);
    };
  }, [glass, spreads]);

  useEffect(() => {
    showing.current = index;
    redraw.current();
  }, [index]);

  const page = pages[index];
  const ready = spreads.length > 0;
  return (
    <div
      ref={frameRef}
      // As wide as the page allows while the book and its caption still fit the height of the screen.
      className="w-full select-none md:w-[min(100%,72rem,calc((100svh-18rem)*1.76))] [@media(max-height:639px)]:!w-full"
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") book.current?.step(1);
        else if (e.key === "ArrowLeft") book.current?.step(-1);
      }}
    >
      {/* Sideways smear for the fast flips of the riffle. */}
      <svg aria-hidden className="absolute size-0">
        <filter id="album-smear" x="-5%" width="110%" y="0" height="100%">
          <feGaussianBlur stdDeviation="14 0" />
        </filter>
      </svg>
      {/* On phones the book is twice as wide as the screen, so its right-hand page fills the view. */}
      <div className="relative z-10 max-md:-mx-4 max-md:overflow-x-clip max-md:px-3 max-md:pb-8 max-md:pt-4">
        <div className="relative [perspective-origin:50%_46%] [perspective:1750px] max-md:left-[-100%] max-md:w-[200%]" style={{ aspectRatio: "2400 / 1360" }}>
          <div ref={tiltRef} className="absolute inset-0" style={{ transformStyle: "preserve-3d" }}>
            {/* The book rests on a surface: soft pools of shadow that ease off while a leaf is in the air. */}
            <div aria-hidden className="absolute inset-x-[-1%] -bottom-[9%] top-[30%] rounded-[50%] bg-[rgba(58,44,26,.42)] opacity-[calc(1-var(--shade,0)*.42)] blur-2xl will-change-[opacity]" />
            <div aria-hidden className="absolute inset-x-[1%] -bottom-[3.5%] top-[70%] rounded-2xl bg-[rgba(44,32,14,.5)] opacity-[calc(1-var(--shade,0)*.5)] blur-md will-change-[opacity]" />
            <div className="absolute inset-0 rounded-[14px] bg-[#faf6ec] shadow-[0_2px_0_#e4dac4,0_4px_0_#cfc2a6,0_6px_0_#e4dac4,0_8px_0_#b9a989]" />
            <div
              ref={bookRef}
              className={`absolute inset-0 cursor-grab touch-pan-y select-none transition-opacity duration-700 active:cursor-grabbing ${ready ? "opacity-100" : "opacity-0"}`}
              style={{ transformStyle: "preserve-3d" }}
            />
          </div>
          {glass && ready ? (
            <div ref={loupeRef} aria-hidden className="absolute left-0 top-0 z-20 cursor-grab touch-none active:cursor-grabbing">
              <div className="absolute left-1/2 top-1/2 h-[12%] w-[74%] origin-left rounded-full bg-[linear-gradient(180deg,rgba(255,255,255,.4),rgba(255,255,255,0)_44%,rgba(0,0,0,.28)),linear-gradient(90deg,#d9bd82_0_14%,#a9884e_14%_20%,#6d4c2b_20%_62%,#5a3d22)] shadow-[0_8px_15px_rgba(58,44,26,.3)] [transform:rotate(40deg)_translate(45%,-50%)]" />
              <div className="absolute inset-0 rounded-full bg-[linear-gradient(146deg,#fdf7e9,#e6d7b4_14%,#b69d70_32%,#7d6740_50%,#cdbb92_66%,#f4ead3_80%,#9b8459)] shadow-[0_10px_18px_rgba(58,44,26,.28),0_26px_40px_rgba(58,44,26,.24)]" />
              <canvas className="absolute inset-[5.5%] size-[89%] rounded-full" />
              <div className="absolute inset-[5.5%] rounded-full bg-[radial-gradient(36%_26%_at_29%_19%,rgba(255,255,255,.3),rgba(255,255,255,0)_76%),radial-gradient(circle,rgba(0,0,0,0)_56%,rgba(46,34,16,.32))] shadow-[inset_0_0_0_1px_rgba(52,40,22,.55),inset_0_4px_12px_rgba(40,30,14,.28)]" />
            </div>
          ) : null}
        </div>
      </div>

      <div className="mt-7 flex flex-wrap items-center justify-center gap-3 max-md:mt-0">
        <button type="button" className={round} aria-label="Previous page" disabled={!ready} onClick={() => book.current?.step(-1)}>
          <ChevronLeft aria-hidden className="size-5" />
        </button>
        <span className="min-w-14 text-center text-sm tabular-nums text-charcoal">
          {index + 1} of {pages.length}
        </span>
        <button type="button" className={round} aria-label="Next page" disabled={!ready} onClick={() => book.current?.step(1)}>
          <ChevronRight aria-hidden className="size-5" />
        </button>
        <button
          type="button"
          aria-pressed={glass}
          disabled={!ready}
          onClick={() => setGlass((g) => !g)}
          className="inline-flex min-h-12 items-center gap-2 rounded-full border border-teal/25 bg-cream px-5 text-sm font-semibold text-teal transition-colors hover:bg-teal hover:text-white disabled:opacity-40 aria-pressed:bg-teal aria-pressed:text-white"
        >
          <Search aria-hidden className="size-4" />
          See the photograph
        </button>
      </div>

      {/* The painted words again as real text, for screen readers, and where the photograph comes from. */}
      <div aria-live="polite" className="relative left-1/2 mt-4 w-max max-w-[calc(100vw-2rem)] -translate-x-1/2 text-center text-sm leading-relaxed text-charcoal">
        <p className="sr-only">
          {page.title}, {page.year}. {page.text} {page.photo.alt}
        </p>
        <p>
          {page.drawn ? "Drawn from the photograph" : "Printed cover"}: {page.holder}. {page.photo.credit?.license}.{" "}
          <a href={page.photo.credit?.sourceUrl} target="_blank" rel="noopener noreferrer" className="text-teal underline underline-offset-2">
            View the original
          </a>
        </p>
      </div>
    </div>
  );
}
