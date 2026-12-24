"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { photos } from "@/data/photos";
import type { World } from "./barasoain-scene";

const RING = "malolos:ring-bells";
/** Tells the loading screen how much of the scene is ready, from 0 to 1. */
export const BUILT = "malolos:built";

/**
 * A real church bell. It only plays when a visitor rings it.
 * Recorded in Balayan, Batangas by kevp888 (Kevin Luce), trimmed; CC BY 4.0, so the site must credit it:
 * https://freesound.org/people/kevp888/sounds/835107/
 */
const BELL_SOUND = "/sounds/church-bell-balayan.mp3";

export function RingBells() {
  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new Event(RING))}
      className="inline-flex min-h-12 items-center rounded-full bg-gold px-6 text-sm font-semibold text-teal-deep transition-colors hover:bg-gold-bright"
    >
      Ring the bells
    </button>
  );
}

/**
 * The fixed 3D scene behind the page. Sections marked `data-chapter="n"` steer it: the camera
 * reaches chapter n when that section is centred on screen. Three.js loads after the page, and a
 * photograph of the church stands in wherever 3D is unavailable.
 */
export function ScrollWorld() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const veilRef = useRef<HTMLDivElement>(null);
  const blurRef = useRef<HTMLCanvasElement>(null);
  const [state, setState] = useState<"loading" | "ready" | "failed">("loading");

  useEffect(() => {
    const bell = new Audio(BELL_SOUND);
    bell.preload = "auto";
    const play = () => {
      bell.currentTime = 0;
      bell.play().catch((err) => console.warn("The bell could not be played.", err));
    };
    addEventListener(RING, play);
    return () => {
      removeEventListener(RING, play);
      bell.pause();
    };
  }, []);

  // While a `data-focus` section fills the screen, whatever is behind it goes out of focus. The blur is a tiny
  // copy of the scene stretched over the screen, which costs almost nothing; a live CSS blur stutters.
  const blurring = useRef(false);
  const copied = useRef(false);
  const focused = useRef(false);
  const onFocus = useRef<() => void>(() => {});
  const copyBlurred = () => {
    const [from, to] = [canvasRef.current, blurRef.current];
    const g = blurring.current && from?.width ? to?.getContext("2d") : null;
    if (!g || !from || !to) return;
    g.filter = "blur(7px)";
    g.drawImage(from, -10, -10, to.width + 20, to.height + 20);
    g.filter = "none";
    g.fillStyle = "rgba(250,247,240,.45)";
    g.fillRect(0, 0, to.width, to.height);
    // Behind the full blur the scene can rest, once there is a copy of it to show.
    if (!copied.current) {
      copied.current = true;
      if (focused.current) setTimeout(() => onFocus.current());
    }
  };
  useEffect(() => {
    const onScroll = () => {
      const r = document.querySelector("[data-focus]")?.getBoundingClientRect();
      const blur = blurRef.current;
      if (!r || !blur) return;
      const f = Math.min(1, Math.max(0, Math.min(innerHeight * 1.05 - r.top, r.bottom - innerHeight * 0.15) / (innerHeight * 0.35)));
      blurring.current = f > 0;
      if (f === 0) copied.current = false;
      blur.style.opacity = String(f);
      blur.style.visibility = f > 0 ? "visible" : "hidden";
      if (f === 1 !== focused.current) {
        focused.current = f === 1;
        onFocus.current();
      }
    };
    onScroll();
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll);
    return () => {
      removeEventListener("scroll", onScroll);
      removeEventListener("resize", onScroll);
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current!;
    let world: World | undefined;
    const stop = new AbortController();
    let drawn = false;
    // The first frame is the last part of the work, and the loading screen waits for it.
    const report = (share: number) => dispatchEvent(new CustomEvent(BUILT, { detail: share }));
    const cleanups: (() => void)[] = [];

    void import("./barasoain-scene")
      .then(async ({ createWorld }) => {
        if (stop.signal.aborted) return;
        report(0.08);
        const w = await createWorld(canvas, {
          reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
          signal: stop.signal,
          onBuilt: (share) => report(0.08 + share * 0.84),
          onFrame: () => {
            copyBlurred();
            if (drawn) return;
            drawn = true;
            requestAnimationFrame(() => {
              setState("ready");
              report(1);
            });
          },
          onVeil: (v) => {
            if (veilRef.current) veilRef.current.style.opacity = String(v);
          },
        });
        if (stop.signal.aborted) return w.dispose();
        world = w;

        let stops: { chapter: number; y: number }[] = [];
        const measure = () => {
          const max = document.documentElement.scrollHeight - innerHeight;
          stops = [...document.querySelectorAll<HTMLElement>("[data-chapter]")].map((el) => {
            const r = el.getBoundingClientRect();
            const chapter = Number(el.dataset.chapter);
            return { chapter, y: chapter === 0 ? 0 : Math.min(max, r.top + scrollY + r.height / 2 - innerHeight / 2) };
          });
        };
        const onScroll = () => {
          let i = 0;
          while (i < stops.length - 2 && scrollY > stops[i + 1].y) i++;
          const [a, b] = [stops[i], stops[i + 1]];
          const f = Math.min(1, Math.max(0, (scrollY - a.y) / Math.max(1, b.y - a.y)));
          w.setProgress(a.chapter + (b.chapter - a.chapter) * f);
        };
        const refresh = () => {
          w.resize();
          measure();
          const foot = document.querySelector<HTMLElement>("[data-closing]")?.offsetHeight ?? 0;
          w.setClosingBand(document.querySelector("header")?.offsetHeight ?? 0, innerHeight - foot);
          onScroll();
        };
        const point = (e: PointerEvent) => [(e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1] as const;
        const onScene = (e: Event) => !(e.target as Element).closest?.("a,button,input,[data-panel],header,footer");
        const onMove = (e: PointerEvent) => {
          if (e.pointerType !== "mouse") return;
          const [x, y] = point(e);
          w.setPointer(x, y);
          document.documentElement.style.cursor = onScene(e) && w.overBells(x, y) ? "pointer" : "";
        };
        const ring = () => w.ringBells();
        const onClick = (e: MouseEvent) => {
          if (onScene(e) && w.overBells(...point(e as PointerEvent))) dispatchEvent(new Event(RING));
        };
        // Nothing needs drawing behind the full blur, which also keeps the page turn smooth.
        const onVisible = () => w.setRunning(!document.hidden && !(focused.current && copied.current));
        onFocus.current = onVisible;

        const observer = new ResizeObserver(refresh);
        observer.observe(document.body);
        addEventListener("scroll", onScroll, { passive: true });
        addEventListener("resize", refresh);
        addEventListener("pointermove", onMove, { passive: true });
        addEventListener("click", onClick);
        addEventListener(RING, ring);
        document.addEventListener("visibilitychange", onVisible);
        cleanups.push(() => {
          onFocus.current = () => {};
          observer.disconnect();
          removeEventListener("scroll", onScroll);
          removeEventListener("resize", refresh);
          removeEventListener("pointermove", onMove);
          removeEventListener("click", onClick);
          removeEventListener(RING, ring);
          document.removeEventListener("visibilitychange", onVisible);
          document.documentElement.style.cursor = "";
        });
        refresh();
        onVisible();
      })
      .catch((err) => {
        if (stop.signal.aborted) return;
        console.warn("3D scene unavailable; showing the photograph instead.", err);
        setState("failed");
        report(1);
      });

    return () => {
      stop.abort();
      cleanups.forEach((f) => f());
      world?.dispose();
    };
  }, []);

  const photo = photos["barasoain-church"];
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 bg-cream">
      {state === "failed" ? <Image src={photo.src} alt="" fill sizes="100vw" className="object-cover opacity-25" /> : null}
      <canvas ref={canvasRef} className={`h-full w-full transition-opacity duration-1000 ${state === "ready" ? "opacity-100" : "opacity-0"}`} />
      <div ref={veilRef} className="absolute inset-0 bg-cream opacity-0" />
      <canvas ref={blurRef} width={320} height={200} className="invisible absolute inset-0 h-full w-full opacity-0 will-change-[opacity]" />
    </div>
  );
}
