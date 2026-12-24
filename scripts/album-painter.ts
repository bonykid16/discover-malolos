/* Paints the pages of the sketchbook. Runs in a browser, started by scripts/build-album.mjs. */

type Page = {
  photo: { src: string; width: number; height: number };
  year: string;
  title: string;
  text: string;
  /** The drawing made from the photograph, and the part of the photograph it shows, as shares [x, y, w, h]. */
  sketch?: { src: string; crop: number[] };
};

/** Size of a painted spread; each page is half as wide. */
const SPREAD = { w: 2400, h: 1360 };
const P = SPREAD.w / 2;
const INK = "#2e251e";
const FADED = "#5d4e40";

type Box = { x: number; y: number; w: number; h: number };

function paper(g: CanvasRenderingContext2D, seed: number) {
  const { w, h } = SPREAD;
  let s = seed * 7919 + 17;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  g.fillStyle = "#faf6ec";
  g.fillRect(0, 0, w, h);
  // Tooth of the watercolour paper.
  for (let i = 0; i < 9000; i++) {
    g.fillStyle = rnd() > 0.5 ? "rgba(120,95,60,.035)" : "rgba(255,255,255,.4)";
    g.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 5, 1 + rnd() * 3);
  }
}

/** The dip into the binding and the turn of the outer edges, laid over the drawing so it sits in the paper. */
function fold(g: CanvasRenderingContext2D) {
  const { w, h } = SPREAD;
  const l = g.createLinearGradient(0, 0, w, 0);
  const at: [number, number][] = [[0, 0.1], [0.025, 0], [0.4, 0], [0.475, 0.09], [0.4965, 0.24], [0.5, 0.46], [0.5035, 0.2], [0.525, 0.07], [0.59, 0], [0.975, 0], [1, 0.1]];
  for (const [x, a] of at) l.addColorStop(x, `rgba(92,68,40,${a})`);
  g.globalCompositeOperation = "multiply";
  g.fillStyle = l;
  g.fillRect(0, 0, w, h);
  g.globalCompositeOperation = "source-over";
}

function wrap(g: CanvasRenderingContext2D, text: string, x: number, y: number, max: number, line: number) {
  let row = "";
  for (const word of text.split(" ")) {
    if (row && g.measureText(`${row} ${word}`).width > max) {
      g.fillText(row, x, y);
      y += line;
      row = word;
    } else row = row ? `${row} ${word}` : word;
  }
  g.fillText(row, x, y);
  return y + line;
}

function fit(ratio: number, box: Box): Box {
  const w = Math.min(box.w, box.h * ratio);
  const h = w / ratio;
  return { x: box.x + (box.w - w) / 2, y: box.y + (box.h - h) / 2, w, h };
}

/** Prints a coloured cover onto the page as ink alone: its paper turns clear, its lettering stays. */
function inked(img: HTMLImageElement): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = img.naturalWidth;
  c.height = img.naturalHeight;
  const g = c.getContext("2d")!;
  g.drawImage(img, 0, 0);
  const d = g.getImageData(0, 0, c.width, c.height);
  for (let i = 0; i < d.data.length; i += 4) {
    const px = (i / 4) % c.width;
    const py = Math.floor(i / 4 / c.width);
    const rim = px < 6 || py < 6 || px > c.width - 7 || py > c.height - 7; // the scan's own black border
    const light = (d.data[i + 1] + d.data[i + 2]) / 2;
    d.data[i] = 46;
    d.data[i + 1] = 44;
    d.data[i + 2] = 66;
    d.data[i + 3] = rim ? 0 : Math.max(0, Math.min(1, (200 - light) / 110)) * 235;
  }
  g.putImageData(d, 0, 0);
  return c;
}

/** Scaled down carefully to the size it is served at. */
const toUrl = async (el: HTMLCanvasElement, width: number) => {
  const out = document.createElement("canvas");
  out.width = width;
  out.height = Math.round((width * SPREAD.h) / SPREAD.w);
  const g = out.getContext("2d")!;
  g.imageSmoothingQuality = "high";
  g.drawImage(el, 0, 0, out.width, out.height);
  return out.toDataURL("image/webp", 0.86);
};

const load = async (src: string) => {
  const img = new Image();
  img.src = src;
  await img.decode();
  return img;
};

/**
 * Paints one open spread twice: as drawn, and with the photograph itself in the same place, for the
 * magnifying glass. Drawings run across both pages; on a phone only the right-hand page is in view, so
 * everything moves there.
 */
// eslint-disable-next-line @typescript-eslint/no-unused-vars -- called by build-album.mjs
async function paintSpread(page: Page, i: number, serif: string, single: boolean): Promise<{ drawn: string; real: string }> {
  const { photo, sketch } = page;
  const [original, drawing] = await Promise.all([load(photo.src), sketch ? load(sketch.src) : null]);
  const el = document.createElement("canvas");
  el.width = SPREAD.w;
  el.height = SPREAD.h;
  const g = el.getContext("2d", { willReadFrequently: false })!;

  const [cx, cy, cw, ch] = sketch?.crop ?? [0, 0, 1, 1];
  const ratio = (photo.width * cw) / (photo.height * ch);
  const box = fit(
    ratio,
    single
      ? { x: P + 50, y: 60, w: P - 90, h: 900 }
      : sketch
        ? { x: 120, y: 50, w: SPREAD.w - 240, h: 1090 }
        : { x: P + 130, y: 90, w: P - 260, h: SPREAD.h - 180 },
  );

  const words = () => {
    g.fillStyle = INK;
    g.textAlign = single ? "center" : "left";
    if (single) {
      g.font = `500 92px ${serif}`;
      g.fillText(page.year, P * 1.5, 1090);
      g.font = `400 58px ${serif}`;
      wrap(g, page.title, P * 1.5, 1175, P - 180, 72);
    } else if (sketch) {
      // A note under the drawing, on the left; the year on the right.
      g.font = `500 52px ${serif}`;
      g.fillText(page.title, 150, 1230);
      g.fillStyle = FADED;
      g.font = `400 34px ${serif}`;
      wrap(g, page.text, 150, 1282, P - 270, 44);
      g.fillStyle = INK;
      g.textAlign = "right";
      g.font = `500 88px ${serif}`;
      g.fillText(page.year, SPREAD.w - 150, 1262);
    } else {
      g.font = `500 88px ${serif}`;
      g.fillText(page.year, 170, 560);
      g.font = `500 60px ${serif}`;
      const y = wrap(g, page.title, 170, 670, P - 420, 76);
      g.fillStyle = FADED;
      g.font = `400 38px ${serif}`;
      wrap(g, page.text, 170, y + 12, P - 420, 58);
    }
  };

  const paint = async (real: boolean) => {
    g.globalCompositeOperation = "source-over";
    paper(g, i + 1);
    if (real) {
      g.drawImage(original, cx * original.naturalWidth, cy * original.naturalHeight, cw * original.naturalWidth, ch * original.naturalHeight, box.x, box.y, box.w, box.h);
    } else {
      g.globalCompositeOperation = "multiply";
      g.drawImage(drawing ?? inked(original), box.x, box.y, box.w, box.h);
      g.globalCompositeOperation = "source-over";
    }
    words();
    if (!real) fold(g);
    return toUrl(el, single ? 1600 : 2048);
  };
  const drawn = await paint(false);
  return { drawn, real: await paint(true) };
}

/** The closed book's cloth cover, corners and all, as one picture. `strokes` are the lines of the site's church mark. */
function paintCover(strokes: string[], years: string, serif: string, sans: string): string {
  const [w, h] = [1212, 1372];
  const canvas = Object.assign(document.createElement("canvas"), { width: w, height: h });
  const g = canvas.getContext("2d")!;
  g.beginPath();
  g.roundRect(0, 0, w, h, [12, 33, 33, 12]);
  g.clip();
  g.fillStyle = "#17363a";
  g.fillRect(0, 0, w, h);
  // The weave of the cloth.
  g.fillStyle = "rgba(255,255,255,.035)";
  for (let y = 0; y < h; y += 7) g.fillRect(0, y, w, 2.4);
  g.fillStyle = "rgba(0,0,0,.07)";
  for (let x = 0; x < w; x += 7) g.fillRect(x, 0, 2.4, h);
  // The spine, and the groove the cover folds along.
  const spine = g.createLinearGradient(0, 0, w * 0.07, 0);
  for (const [at, colour] of [[0, "rgba(0,0,0,.34)"], [0.38, "rgba(255,255,255,.09)"], [0.88, "rgba(0,0,0,.3)"], [1, "rgba(255,255,255,.06)"]] as const) spine.addColorStop(at, colour);
  g.fillStyle = spine;
  g.fillRect(0, 0, w * 0.07, h);
  // Gold stamping.
  g.strokeStyle = "rgba(232,184,79,.7)";
  g.lineWidth = 2.4;
  g.beginPath();
  g.roundRect(w * 0.12, h * 0.045, w * 0.825, h * 0.91, 14);
  g.stroke();
  const middle = w * 0.53;
  g.save();
  const k = (w * 0.3) / 56;
  g.translate(middle - 28 * k, h * 0.3 - 4 * k);
  g.scale(k, k);
  g.strokeStyle = "#e8b84f";
  g.lineWidth = 1;
  g.lineCap = g.lineJoin = "round";
  for (const d of strokes) g.stroke(new Path2D(d));
  g.beginPath();
  g.arc(33, 22, 2.6, 0, Math.PI * 2);
  g.stroke();
  g.restore();
  g.fillStyle = "#e8b84f";
  g.textAlign = "center";
  g.font = `400 118px ${serif}`;
  g.fillText("Malolos", middle, h * 0.63);
  g.globalAlpha = 0.9;
  g.font = `400 34px ${sans}`;
  g.fillText(years, middle, h * 0.69);
  return canvas.toDataURL("image/webp", 0.9);
}
