"use client";

import { ChevronLeft, ChevronRight, Search, X } from "lucide-react";
import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import type { Photo } from "@/lib/types";
import { openBook, type Book } from "./page-turn";

export type AlbumPage = {
  key: string;
  photo: Photo;
  year: string;
  title: string;
  text: string;
  holder: string;
  /** A printed cover rather than a photograph. */
  cover: boolean;
};

/** The picture of an open spread. Phones get a layout of their own. */
const picture = (key: string, narrow: boolean) => `/images/album/${key}-${narrow ? "narrow" : "wide"}.webp`;

const ZOOM = 1.7;
/** How long the cover takes to swing open or shut, in milliseconds. */
const COVER_TIME = 1000;
const swing = "transition-transform duration-1000 ease-[cubic-bezier(.45,.05,.2,1)] motion-reduce:transition-none";
/** The shadow only reaches to the left while the cover is over there. */
const spread = (shut: boolean) => `transition-transform duration-500 motion-reduce:transition-none ${shut ? "ease-in" : "delay-500 ease-out"}`;
const cloth = "bg-teal bg-[repeating-linear-gradient(0deg,rgba(255,255,255,.035)_0_1px,transparent_1px_3px),repeating-linear-gradient(90deg,rgba(0,0,0,.07)_0_1px,transparent_1px_3px)]";
const block = "bg-[#faf6ec] shadow-[0_2px_0_#e4dac4,0_4px_0_#cfc2a6,0_6px_0_#e4dac4,0_8px_0_#b9a989]";
/** One half of a spread, as a background. */
const half = (url: string | undefined, side: "left" | "right") => (url ? { backgroundImage: `url(${url})`, backgroundSize: "200% 100%", backgroundPosition: `${side} center` } : undefined);
const round = "inline-flex size-12 items-center justify-center rounded-full border border-teal/25 bg-cream text-teal transition-colors hover:bg-teal hover:text-white disabled:opacity-40";

/**
 * Old photographs printed in a book. It lies closed, which costs almost nothing while the page scrolls, and only
 * a click opens it. Then drag, tap or use the buttons to turn a page; the glass enlarges what it lies on.
 */
export function OldAlbum({ pages }: { pages: AlbumPage[] }) {
  const frameRef = useRef<HTMLDivElement>(null);
  const bookRef = useRef<HTMLDivElement>(null);
  const tiltRef = useRef<HTMLDivElement>(null);
  const loupeRef = useRef<HTMLDivElement>(null);
  const book = useRef<Book | null>(null);
  const showing = useRef(0);
  const redraw = useRef(() => {});
  const [index, setIndex] = useState(0);
  const [narrow, setNarrow] = useState<boolean | null>(null); // unknown until the book is near
  const [phase, setPhase] = useState<"closed" | "opening" | "open" | "closing">("closed");
  const [bookmark, setBookmark] = useState(0); // the spread the cover opens on
  const spreads = useMemo(() => (narrow === null ? [] : pages.map((p) => picture(p.key, narrow))), [pages, narrow]);
  const nextRef = useRef<HTMLButtonElement>(null);
  const openRef = useRef<HTMLButtonElement>(null);
  const [glass, setGlass] = useState(false);
  const shove = useRef<(dir: 1 | -1 | 0) => void>(() => {});

  // The first picture is fetched when the book is near; the others wait until it is opened.
  useEffect(() => {
    const query = window.matchMedia("(max-width: 767px)");
    const measure = () => setNarrow(query.matches);
    const near = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        near.disconnect();
        measure();
        query.addEventListener("change", measure);
      },
      { rootMargin: "1600px" },
    );
    near.observe(frameRef.current!);
    return () => {
      near.disconnect();
      query.removeEventListener("change", measure);
    };
  }, []);

  // While the cover swings, the pages are decoded off the main thread.
  useEffect(() => {
    if (phase !== "opening" && phase !== "closing") return;
    let left = false;
    const time = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : COVER_TIME;
    const swung = new Promise((done) => setTimeout(done, time));
    const decoded =
      phase === "closing"
        ? null
        : Promise.all(
            // The page it opens on and its neighbours; the book fetches the others as they come near.
            [0, 1, -1].map((n) => {
              const img = new window.Image();
              img.src = spreads.at((showing.current + n) % spreads.length)!;
              return img.decode();
            }),
          ).catch((err) => console.warn("A page of the album could not be loaded.", err));
    void Promise.all([swung, decoded]).then(() => {
      if (left) return;
      setPhase(phase === "opening" ? "open" : "closed");
      // Where there is room for it, the glass is laid on the open book.
      if (phase === "opening" && matchMedia("(pointer: fine)").matches && !matchMedia("(max-width: 767px)").matches) setGlass(true);
    });
    return () => {
      left = true;
    };
  }, [phase, spreads]);

  // Once open, the turning pages take the place of the still ones.
  useEffect(() => {
    if (phase !== "open") return;
    book.current = openBook(bookRef.current!, spreads, {
      start: showing.current,
      reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
      onTurn: setIndex,
      onMoving: (dir) => shove.current(dir),
    });
    return () => {
      book.current?.dispose();
      book.current = null;
    };
  }, [phase, spreads]);

  // The buttons under the book change with it, so keyboard focus is passed on to the new ones.
  const passFocus = useRef(false);
  useEffect(() => {
    if (!passFocus.current || (phase !== "open" && phase !== "closed")) return;
    passFocus.current = false;
    (phase === "open" ? nextRef : openRef).current?.focus({ preventScroll: true });
  }, [phase]);

  const open = () => {
    if (phase !== "closed" || !spreads.length) return;
    passFocus.current = true;
    setPhase("opening");
  };
  const close = () => {
    if (phase !== "open") return;
    passFocus.current = true;
    setGlass(false);
    setBookmark(showing.current);
    setPhase("closing");
  };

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
      // Exactly flat at rest, so the pages are at their sharpest.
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
    // The pages are opened off the main thread, so neither scrolling nor a page turn waits for them.
    const sheets = new Map<number, ImageBitmap>();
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
      const sheet = sheets.get(showing.current);
      if (!sheet) return;
      const k = (size / lens.clientWidth) * ZOOM;
      g.imageSmoothingQuality = "high";
      g.drawImage(sheet, size / 2 - at.x * w * k, size / 2 - at.y * h * k, w * k, h * k);
    };
    // Only the open page and its neighbours are kept: each takes many megabytes.
    const near = () => [0, 1, -1].map((n) => (showing.current + n + spreads.length) % spreads.length);
    let gathering = false;
    const gather = async () => {
      if (gathering) return;
      gathering = true;
      try {
        for (let i; !closed && (i = near().find((n) => !sheets.has(n))) !== undefined; ) {
          const sheet = await createImageBitmap(await (await fetch(spreads[i])).blob());
          if (closed) return sheet.close();
          sheets.set(i, sheet);
          if (i === showing.current) place();
          for (const [n, old] of sheets) {
            if (near().includes(n)) continue;
            old.close();
            sheets.delete(n);
          }
        }
      } catch (err) {
        console.warn("A page could not be enlarged.", err);
      } finally {
        gathering = false;
      }
    };
    redraw.current = () => {
      place();
      void gather();
    };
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
    redraw.current();
    loupe.addEventListener("pointerdown", down);
    loupe.addEventListener("pointermove", move);
    loupe.addEventListener("pointerup", up);
    loupe.addEventListener("pointercancel", up);
    addEventListener("resize", place);
    return () => {
      closed = true;
      sheets.forEach((p) => p.close());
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
  const ready = phase === "open";
  const shut = phase === "closed" || phase === "closing";
  const still = spreads[bookmark];
  return (
    <div
      ref={frameRef}
      // As wide as the page allows while the book and its caption still fit the height of the screen.
      className="w-full select-none md:w-[min(100%,72rem,calc((100svh-22rem)*1.76))] [@media(max-height:639px)]:!w-full"
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") book.current?.step(1);
        else if (e.key === "ArrowLeft") book.current?.step(-1);
      }}
    >
      {/* On phones the book is twice as wide as the screen, so its right-hand page fills the view. */}
      <div className="relative z-10 max-md:-mx-4 max-md:overflow-x-clip max-md:px-3 max-md:pb-8 max-md:pt-4">
        <div className="relative [perspective-origin:50%_46%] [perspective:1750px] max-md:left-[-100%] max-md:w-[200%]" style={{ aspectRatio: "2400 / 1360" }}>
          <div ref={tiltRef} className="absolute inset-0" style={{ transformStyle: "preserve-3d" }}>
            {/* Closed, the book is one page wide: on wide screens it lies in the middle and slides over as it opens. */}
            <div className={`absolute inset-0 ${swing} ${shut ? "md:-translate-x-1/4" : ""}`} style={{ transformStyle: "preserve-3d" }}>
              {/* The book rests on a surface: soft pools of shadow that ease off while a leaf is in the air. */}
              <div aria-hidden className={`absolute inset-x-[-1%] -bottom-[9%] top-[30%] origin-right ${spread(shut)} ${shut ? "scale-x-[.51]" : ""}`}>
                <div className="size-full rounded-[50%] bg-[rgba(58,44,26,.42)] opacity-[calc(1-var(--shade,0)*.42)] blur-2xl will-change-[opacity]" />
              </div>
              <div aria-hidden className={`absolute inset-x-[1%] -bottom-[3.5%] top-[70%] origin-right ${spread(shut)} ${shut ? "scale-x-50" : ""}`}>
                <div className="size-full rounded-2xl bg-[rgba(44,32,14,.5)] opacity-[calc(1-var(--shade,0)*.5)] blur-md will-change-[opacity]" />
              </div>
              {/* The back board, the block of pages and the page the book opens on. */}
              <div aria-hidden className={`absolute -bottom-[15px] -right-[7px] -top-[6px] left-1/2 rounded-r-[14px] ${cloth}`} />
              <div aria-hidden className={`absolute inset-y-0 left-1/2 right-0 rounded-r-[14px] ${block}`} style={half(still, "right")} />
              {/* The front cover turns on the spine. Its inside carries the left-hand page. */}
              <div
                className={`group absolute inset-y-0 left-1/2 right-0 origin-left ${swing} ${
                  shut ? "cursor-pointer [transform:translateZ(1px)] hover:[transform:translateZ(1px)_rotateY(-9deg)]" : "pointer-events-none [transform:translateZ(1px)_rotateY(-180deg)]"
                }`}
                style={{ transformStyle: "preserve-3d" }}
                onClick={open}
              >
                {/* One finished picture, corners included: drawn here, it made the page stumble as it scrolled into view. */}
                <Image
                  src="/images/album/cover.webp"
                  alt=""
                  width={1212}
                  height={1372}
                  unoptimized
                  draggable={false}
                  className="absolute -top-[6px] left-0 h-[calc(100%+12px)] w-[calc(100%+7px)] max-w-none [backface-visibility:hidden]"
                />
                <div aria-hidden className="absolute inset-0 [backface-visibility:hidden] [transform:rotateY(180deg)]">
                  <div className={`absolute -bottom-[15px] -left-[7px] -top-[6px] right-0 rounded-l-[14px] ${cloth}`} />
                  <div className={`absolute inset-0 rounded-l-[14px] ${block}`} style={half(still, "left")} />
                </div>
              </div>
              <div
                ref={bookRef}
                className={`absolute inset-0 touch-pan-y select-none ${ready ? "cursor-grab active:cursor-grabbing" : "pointer-events-none"}`}
                style={{ transformStyle: "preserve-3d", transform: "translateZ(2px)" }}
              />
            </div>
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
        {phase === "closed" ? (
          <button ref={openRef} type="button" disabled={!spreads.length} onClick={open} className="inline-flex min-h-12 items-center rounded-full bg-teal px-6 text-sm font-semibold text-white transition-colors hover:bg-teal-soft">
            Open the book
          </button>
        ) : (
          <>
            <button type="button" className={round} aria-label="Previous page" disabled={!ready} onClick={() => book.current?.step(-1)}>
              <ChevronLeft aria-hidden className="size-5" />
            </button>
            <span className="min-w-14 text-center text-sm tabular-nums text-charcoal">
              {index + 1} of {pages.length}
            </span>
            <button ref={nextRef} type="button" className={round} aria-label="Next page" disabled={!ready} onClick={() => book.current?.step(1)}>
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
              Magnifying glass
            </button>
            <button type="button" className={round} aria-label="Close the book" disabled={!ready} onClick={close}>
              <X aria-hidden className="size-5" />
            </button>
          </>
        )}
      </div>

      {/* The painted words again as real text, for screen readers, and where the photograph comes from. */}
      <div aria-live="polite" className={`relative left-1/2 mt-4 w-max max-w-[calc(100vw-2rem)] -translate-x-1/2 text-center text-sm leading-relaxed text-charcoal ${ready ? "" : "invisible"}`}>
        <p className="sr-only">
          {page.title}, {page.year}. {page.text} {page.photo.alt}
        </p>
        <p>
          {page.cover ? page.holder : `Photograph: ${page.holder}`}. {page.photo.credit?.license}.{" "}
          {page.photo.credit?.sourceUrl ? (
            <a href={page.photo.credit.sourceUrl} target="_blank" rel="noopener noreferrer" className="text-teal underline underline-offset-2">
              See the source
            </a>
          ) : null}
        </p>
      </div>
    </div>
  );
}
