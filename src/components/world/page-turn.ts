/*
 * A book whose pages bend as they turn.
 *
 * The turning leaf is a chain of narrow strips, each hinged on the one before it, so the page curls the
 * way paper does. The idea comes from ThreeUI Community's "Sketchbook" page, rewritten for this site.
 * MIT License, Copyright (c) 2026 Meng To. Permission is granted, free of charge, to use, copy, modify
 * and distribute this software provided this notice is kept. Provided "as is", without warranty.
 * Full text: node_modules/@designcodeio/threeui/LICENSE
 */

const STRIPS = 18;
/** Pages are drawn at twice their size on ordinary screens, so they stay sharp while tilted or turning. */
const FINE = typeof window !== "undefined" && window.devicePixelRatio < 1.5 ? 2 : 1;
const CORNER = 14 * FINE; // rounded page corners
const CURL = 0.6; // how far the page bows at the middle of a turn, in radians

const LEFT = `${CORNER}px 0 0 ${CORNER}px`;
const RIGHT = `0 ${CORNER}px ${CORNER}px 0`;

const SHADE = "58,43,20";

type Turn = { dir: 1 | -1; from: number; to: number; t: number };

export type Book = {
  step(dir: 1 | -1): void;
  goTo(index: number): void;
  /** Flips quickly through the whole book and comes back to the page it started on. */
  riffle(): void;
  dispose(): void;
};

/**
 * `spreads` are pictures of the open book, two pages wide. `book` must be sized and positioned by the page.
 * While a leaf is in the air, `--shade` on the parent of `book` runs from 0 to 1 and back.
 */
export function openBook(book: HTMLElement, spreads: string[], opts: { reducedMotion: boolean; onTurn: (index: number) => void; onMoving: (dir: 1 | -1 | 0) => void }): Book {
  const count = spreads.length;
  let index = 0;
  let turn: Turn | null = null;
  let strips: { el: HTMLElement; dark: HTMLElement[]; glow: HTMLElement[] }[] = [];
  let cast: HTMLElement[] = [];
  let raf = 0;
  let flips: number[] | null = null; // while riffling: how long each remaining flip takes, in seconds

  const div = (parent: HTMLElement, css: Partial<CSSStyleDeclaration>) => {
    const el = document.createElement("div");
    Object.assign(el.style, { position: "absolute" }, css);
    parent.append(el);
    return el;
  };
  /** One slice of a spread: `left` and `width` are shares of the spread's width. */
  const slice = (spread: number, left: number, width: number): Partial<CSSStyleDeclaration> => ({
    backgroundImage: `url(${spreads[spread]})`,
    backgroundSize: `${100 / width}% 100%`,
    backgroundPosition: `${(left / (1 - width)) * 100}% 0`,
  });

  const size: Partial<CSSStyleDeclaration> = {
    top: "0",
    left: "0",
    width: `${FINE * 100}%`,
    height: `${FINE * 100}%`,
    transform: `scale3d(${1 / FINE}, ${1 / FINE}, ${1 / FINE})`,
    transformOrigin: "0 0",
  };
  book.textContent = "";
  // Every spread lies ready under the open page, so none has to be decoded in the middle of a turn.
  const ready = div(book, { ...size, willChange: "transform" });
  for (const url of spreads) div(ready, { inset: "2px", borderRadius: `${CORNER}px`, backgroundImage: `url(${url})`, backgroundSize: "100% 100%" });
  const sheet = div(book, { ...size, transformStyle: "preserve-3d" });

  function paint() {
    sheet.textContent = "";
    strips = [];
    cast = [];
    if (!turn) {
      book.parentElement!.style.setProperty("--shade", "0");
      div(sheet, { inset: "0", willChange: "transform", borderRadius: `${CORNER}px`, backgroundImage: `url(${spreads[index]})`, backgroundSize: "100% 100%" });
      return;
    }
    const { dir, from, to } = turn;
    // What lies flat: the half not being turned, and the new page being uncovered.
    const smear = flips && flips[0] < 0.17 ? "url(#album-smear)" : "";
    const left = div(sheet, { willChange: "transform", inset: "0 50% 0 0", filter: smear, borderRadius: LEFT, ...slice(dir > 0 ? from : to, 0, 0.5) });
    const right = div(sheet, { willChange: "transform", inset: "0 0 0 50%", filter: smear, borderRadius: RIGHT, ...slice(dir > 0 ? to : from, 0.5, 0.5) });
    // The shadow the lifted leaf throws on the pages beneath it.
    cast = [
      div(left, { inset: "0 0 0 auto", width: "92%", background: "linear-gradient(270deg, rgba(52,38,20,.3), rgba(52,38,20,0) 82%)" }),
      div(right, { inset: "0 auto 0 0", width: "92%", background: "linear-gradient(90deg, rgba(52,38,20,.24), rgba(52,38,20,0) 82%)" }),
    ];
    const w = 0.5 / STRIPS;
    let host = div(sheet, { top: "0", bottom: "0", width: "50%", left: dir > 0 ? "50%" : "0", transformStyle: "preserve-3d" });
    for (let i = 0; i < STRIPS; i++) {
      const strip = div(host, {
        top: "0",
        bottom: "0",
        width: i === 0 ? `${100 / STRIPS}%` : "100%",
        [dir > 0 ? "left" : "right"]: i === 0 ? "0" : "100%",
        transformOrigin: dir > 0 ? "0 50%" : "100% 50%",
        transformStyle: "preserve-3d",
      });
      const outward = 0.5 + i * w; // this strip on a right-hand page
      const mirrored = 0.5 - (i + 1) * w; // and on a left-hand one
      const faces = [from, to].map((spread, side) => {
        const face = div(strip, {
          inset: `0 ${-0.8 * FINE}px`,
          backfaceVisibility: "hidden",
          willChange: "transform",
          overflow: "hidden",
          // The free edge of the leaf keeps its rounded corners; the back is seen mirrored.
          borderRadius: i === STRIPS - 1 ? ((dir > 0) === (side === 0) ? RIGHT : LEFT) : "",
          transform: side ? "rotateY(180deg)" : "",
          ...slice(spread, (dir > 0) === (side === 0) ? outward : mirrored, w),
        });
        return [div(face, { inset: "0" }), div(face, { inset: "0", background: "#fffaf0" })];
      });
      strips.push({ el: strip, dark: faces.map((f) => f[0]), glow: faces.map((f) => f[1]) });
      host = strip;
    }
    pose();
  }

  function pose() {
    if (!turn) return;
    const swing = Math.PI * turn.t;
    const bow = CURL * Math.sin(swing);
    const root = swing + bow;
    const bend = (2 * bow) / STRIPS;
    const air = Math.sin(swing);
    book.parentElement!.style.setProperty("--shade", air.toFixed(3));
    for (const c of cast) c.style.opacity = (air * 0.62).toFixed(3);
    const facing = (i: number) => Math.abs(Math.cos(root - i * bend));
    strips.forEach(({ el, dark, glow }, i) => {
      el.style.transform = `rotateY(${-turn!.dir * (i === 0 ? root : -bend)}rad)`;
      // Shaded from this strip's hinge to the next one's, so no seams show along the curve.
      const near = `rgba(${SHADE},${((1 - facing(i)) * 0.62).toFixed(3)})`;
      const far = `rgba(${SHADE},${((1 - facing(i + 1)) * 0.62).toFixed(3)})`;
      dark.forEach((d, side) => {
        d.style.background = `linear-gradient(${(turn!.dir > 0) === (side === 0) ? 90 : 270}deg, ${near}, ${far})`;
      });
      for (const g of glow) g.style.opacity = (air * facing(i) ** 2 * 0.2).toFixed(3);
    });
  }

  function settle(at: number) {
    cancelAnimationFrame(raf);
    turn = null;
    index = at;
    paint();
    opts.onMoving(0);
  }

  function begin(dir: 1 | -1, to = (index + dir + count) % count) {
    if (turn) settle(turn.to);
    flips = null;
    turn = { dir, from: index, to, t: 0 };
    opts.onMoving(dir);
    paint();
  }

  /** Lets go of the page: a spring carries it over, or back where it came from. */
  function release(over: boolean, speed = 0) {
    if (!turn) return;
    const goal = over ? 1 : 0;
    const end = over ? turn.to : turn.from;
    if (over) opts.onTurn(end);
    if (opts.reducedMotion) return settle(end);
    let v = speed;
    let last = performance.now();
    const run = (now: number) => {
      if (!turn) return;
      const dt = Math.min(0.032, (now - last) / 1000);
      last = now;
      v += (-170 * (turn.t - goal) - 26 * v) * dt;
      turn.t = Math.min(1, Math.max(0, turn.t + v * dt));
      if (Math.abs(turn.t - goal) < 0.002 && Math.abs(v) < 0.02) return settle(end);
      pose();
      raf = requestAnimationFrame(run);
    };
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(run);
  }

  /** One flip of the riffle, at an even pace, then the next. */
  function flip() {
    if (!flips?.length) {
      flips = null;
      return settle(index);
    }
    const time = flips[0];
    turn = { dir: 1, from: index, to: (index + 1) % count, t: 0 };
    paint();
    const start = performance.now();
    const run = (now: number) => {
      if (!turn || !flips) return;
      turn.t = Math.min(1, Math.max(0, (now - start) / 1000 / time));
      pose();
      if (turn.t < 1) return void (raf = requestAnimationFrame(run));
      index = turn.to;
      turn = null;
      flips.shift();
      flip();
    };
    raf = requestAnimationFrame(run);
  }

  let drag: { x: number; at: number; width: number; moved: boolean; speed: number } | null = null;
  const onDown = (e: PointerEvent) => {
    if (e.button !== 0) return;
    const r = book.getBoundingClientRect();
    const seen = book.parentElement!.getBoundingClientRect();
    // On a phone only the right-hand page shows, so the side is judged from what is on screen.
    begin(e.clientX > seen.left + seen.width / 2 ? 1 : -1);
    drag = { x: e.clientX, at: performance.now(), width: Math.min(r.width, seen.width * 1.4), moved: false, speed: 0 };
    book.setPointerCapture(e.pointerId);
  };
  const onMove = (e: PointerEvent) => {
    if (!drag || !turn) return;
    const pulled = (e.clientX - drag.x) * -turn.dir;
    if (Math.abs(pulled) > 5) drag.moved = true;
    const t = Math.min(1, Math.max(0, pulled / (drag.width * 0.62)));
    const now = performance.now();
    drag.speed = (t - turn.t) / Math.max(0.004, (now - drag.at) / 1000);
    drag.at = now;
    turn.t = t;
    if (!opts.reducedMotion) pose();
  };
  const onUp = (e: PointerEvent) => {
    if (!drag || !turn) return;
    const { moved, speed } = drag;
    drag = null;
    // A tap turns the page; a drag turns it when pulled far or fast enough.
    release(e.type === "pointerup" && (!moved || turn.t > 0.42 || speed > 1.1), Math.max(-4, Math.min(4, speed)));
  };
  book.addEventListener("pointerdown", onDown);
  book.addEventListener("pointermove", onMove);
  book.addEventListener("pointerup", onUp);
  book.addEventListener("pointercancel", onUp);
  paint();

  return {
    step(dir) {
      begin(dir);
      release(true);
    },
    goTo(to) {
      const now = turn ? turn.to : index;
      if (to === now) return;
      begin(to > now ? 1 : -1, to);
      release(true);
    },
    riffle() {
      if (turn || opts.reducedMotion) return;
      const n = count * 2;
      flips = Array.from({ length: n }, (_, i) => 0.26 - 0.19 * Math.sin((Math.PI * i) / (n - 1)));
      opts.onMoving(1);
      flip();
    },
    dispose() {
      cancelAnimationFrame(raf);
      book.removeEventListener("pointerdown", onDown);
      book.removeEventListener("pointermove", onMove);
      book.removeEventListener("pointerup", onUp);
      book.removeEventListener("pointercancel", onUp);
      book.textContent = "";
    },
  };
}
