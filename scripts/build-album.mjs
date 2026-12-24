/*
 * Paints the sketchbook's pages into public/images/album, so visitors download finished pictures
 * instead of having their browser draw them while they scroll.
 *
 * Run it after changing src/data/album.json, src/data/sketches.json or a drawing:
 *   1. npm run dev
 *   2. node scripts/build-album.mjs
 *
 * It borrows the running site for its fonts and photographs, in a headless Edge or Chrome
 * (set BROWSER to the program's path if it is not found).
 */
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { stripTypeScriptTypes } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";

const SITE = process.env.SITE ?? "http://localhost:3000";
const PORT = 9377;
const browser = [
  process.env.BROWSER,
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
].find((p) => p && existsSync(p));
if (!browser) throw new Error("No browser found; set BROWSER to its path.");

const json = (p) => JSON.parse(readFileSync(p, "utf8"));
const credits = json("src/data/photo-credits.json");
const sketches = json("src/data/sketches.json");
const pages = json("src/data/album.json").map((p) => ({ ...p, photo: credits[p.key], sketch: sketches[p.key] }));
const painter = stripTypeScriptTypes(readFileSync("scripts/album-painter.ts", "utf8"));

const app = spawn(browser, ["--headless=new", `--remote-debugging-port=${PORT}`, `--user-data-dir=${mkdtempSync(join(tmpdir(), "album-"))}`, "about:blank"]);
try {
  let tab;
  for (let i = 0; i < 60 && !tab; i++) {
    await new Promise((r) => setTimeout(r, 250));
    tab = await fetch(`http://127.0.0.1:${PORT}/json`).then((r) => r.json()).then((l) => l.find((t) => t.type === "page")).catch(() => undefined);
  }
  if (!tab) throw new Error("The browser did not start.");
  const ws = new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((r) => ws.addEventListener("open", r));
  let id = 0;
  const waiting = new Map();
  ws.addEventListener("message", (e) => {
    const m = JSON.parse(e.data);
    waiting.get(m.id)?.(m);
  });
  const send = (method, params) => new Promise((r) => (waiting.set(++id, r), ws.send(JSON.stringify({ id, method, params }))));
  await send("Page.navigate", { url: `${SITE}/about` });
  await new Promise((r) => setTimeout(r, 4000));

  mkdirSync("public/images/album", { recursive: true });
  const strokes = [...readFileSync("src/components/site/logo.tsx", "utf8").split("MARK_STROKES = [")[1].split("];")[0].matchAll(/"([^"]+)"/g)].map((m) => m[1]);
  const years = pages.map((p) => +p.year.match(/\d{4}/)[0]);
  const cover = await send("Runtime.evaluate", {
    awaitPromise: true,
    returnByValue: true,
    expression: `(async () => { ${painter}
      const [serif, sans] = ["--font-playfair", "--font-inter"].map((v) => getComputedStyle(document.body).getPropertyValue(v));
      if (!serif || !sans) throw new Error("The site's fonts are not on the page");
      await Promise.all([serif, sans].map((f) => document.fonts.load("400 40px " + f)));
      return paintCover(${JSON.stringify(strokes)}, "${Math.min(...years)} to ${Math.max(...years)}", serif, sans); })()`,
  });
  if (cover.result.exceptionDetails) throw new Error(cover.result.exceptionDetails.exception?.description ?? "The cover could not be painted");
  writeFileSync("public/images/album/cover.webp", Buffer.from(cover.result.result.value.split(",")[1], "base64"));
  for (const [i, page] of pages.entries()) {
    for (const narrow of [false, true]) {
      const { result } = await send("Runtime.evaluate", {
        awaitPromise: true,
        returnByValue: true,
        expression: `(async () => { ${painter}
          const serif = getComputedStyle(document.body).getPropertyValue("--font-playfair");
          if (!serif) throw new Error("Playfair is not on the page");
          await Promise.all([400, 500].map((w) => document.fonts.load(w + " 40px " + serif)));
          return paintSpread(${JSON.stringify(page)}, ${i}, serif, ${narrow}); })()`,
      });
      if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description ?? "Painting failed");
      for (const kind of ["drawn", "real"]) {
        const file = `public/images/album/${page.key}-${narrow ? "narrow" : "wide"}-${kind}.webp`;
        writeFileSync(file, Buffer.from(result.result.value[kind].split(",")[1], "base64"));
      }
    }
    console.log(page.key);
  }
  ws.close();
} finally {
  app.kill();
}
