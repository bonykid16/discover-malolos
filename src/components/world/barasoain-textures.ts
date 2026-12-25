import * as THREE from "three";

/** Size in metres of the builders' stone in the pediment. */
export const PLAQUE = { w: 1.5, h: 1.26 };
/** The marker, measured from the middle of its panel: panel size, top and bottom of the whole casting, middle of the oval. */
export const MARKER = { w: 1.14, h: 0.86, top: 0.67, bottom: -0.57, crest: 0.525 };

/* Every surface in the 3D scene is painted here at load time, so the scene downloads no images. */

/** Small seeded random generator, so the scene looks the same on every visit. */
export function seeded(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function canvas(w: number, h: number) {
  const el = document.createElement("canvas");
  el.width = w;
  el.height = h;
  return { el, g: el.getContext("2d")! };
}

export function texture(el: HTMLCanvasElement, { srgb = true, repeat = true } = {}) {
  const t = new THREE.CanvasTexture(el);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8;
  return t;
}

export function speckle(g: CanvasRenderingContext2D, w: number, h: number, n: number, rnd: () => number, alpha: number) {
  for (let i = 0; i < n; i++) {
    g.fillStyle = rnd() > 0.5 ? `rgba(255,250,235,${alpha * rnd()})` : `rgba(50,42,32,${alpha * rnd()})`;
    const s = 1 + rnd() * 3;
    g.fillRect(rnd() * w, rnd() * h, s, s);
  }
}

type Masonry = { rows: number; minW: number; maxW: number; mortar: string; tones: string[]; gap: number; stains: number; seed: number };

/** Coursed masonry: a colour map and a matching height map. */
function masonry(o: Masonry) {
  const S = 1024;
  const rnd = seeded(o.seed);
  const c = canvas(S, S);
  const b = canvas(S, S);
  c.g.fillStyle = o.mortar;
  c.g.fillRect(0, 0, S, S);
  b.g.fillStyle = "#555";
  b.g.fillRect(0, 0, S, S);
  const rowH = S / o.rows;
  for (let r = 0; r < o.rows; r++) {
    let x = 0;
    while (x < S) {
      let w = o.minW + rnd() * (o.maxW - o.minW);
      if (S - x - w < o.minW) w = S - x;
      const tone = o.tones[Math.floor(rnd() * o.tones.length)];
      c.g.fillStyle = tone;
      c.g.fillRect(x + o.gap, r * rowH + o.gap, w - o.gap * 2, rowH - o.gap * 2);
      const v = 165 + Math.floor(rnd() * 70);
      b.g.fillStyle = `rgb(${v},${v},${v})`;
      b.g.fillRect(x + o.gap, r * rowH + o.gap, w - o.gap * 2, rowH - o.gap * 2);
      x += w;
    }
  }
  for (let i = 0; i < o.stains; i++) {
    const x = rnd() * S;
    const y = rnd() * S;
    const rad = 40 + rnd() * 130;
    const grad = c.g.createRadialGradient(x, y, 0, x, y, rad);
    grad.addColorStop(0, `rgba(66,60,50,${0.05 + rnd() * 0.14})`);
    grad.addColorStop(1, "rgba(66,60,50,0)");
    c.g.fillStyle = grad;
    c.g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
  speckle(c.g, S, S, 9000, rnd, 0.2);
  speckle(b.g, S, S, 9000, rnd, 0.35);
  return { map: texture(c.el), bump: texture(b.el, { srgb: false }) };
}

export const stoneTexture = () =>
  masonry({
    rows: 18, minW: 70, maxW: 170, gap: 2, stains: 40, seed: 11,
    mortar: "#aaa69c",
    tones: ["#d6d3ca", "#cbc8bf", "#dfdcd3", "#c2bfb6", "#d2cdc1", "#d9d5ca", "#bab7ae"],
  });

export const brickTexture = () =>
  masonry({
    rows: 40, minW: 58, maxW: 74, gap: 2, stains: 16, seed: 5,
    mortar: "#c9b8a2",
    tones: ["#b8694a", "#c0745a", "#ab5d42", "#c98468", "#b56f53"],
  });

/** Hexagonal pavers, as on the church plaza. */
export function paverTexture() {
  const S = 1024;
  const { el, g } = canvas(S, S);
  const rnd = seeded(21);
  g.fillStyle = "#cfc1b0";
  g.fillRect(0, 0, S, S);
  const cols = 16;
  const w = S / cols;
  const rows = 18;
  const h = S / rows;
  const tones = ["#d9aa95", "#d3a18b", "#dfb5a1", "#cf9d88", "#d8b4a2", "#cbbfae"];
  const picks = Array.from({ length: rows * (cols + 1) }, () => tones[Math.floor(rnd() * tones.length)]);
  for (let r = -1; r <= rows; r++) {
    for (let c = -1; c <= cols; c++) {
      const cx = (c + (Math.abs(r) % 2 ? 0.5 : 0) + 0.5) * w;
      const cy = (r + 0.5) * h;
      g.fillStyle = picks[((r + rows) % rows) * cols + ((c + cols) % cols)];
      g.beginPath();
      for (let k = 0; k < 6; k++) {
        const a = (Math.PI / 3) * k + Math.PI / 6;
        g.lineTo(cx + Math.cos(a) * w * 0.545, cy + Math.sin(a) * h * 0.63);
      }
      g.closePath();
      g.fill();
    }
  }
  speckle(g, S, S, 7000, rnd, 0.14);
  return texture(el);
}

/** Metres covered by one repeat of the capiz lattice, and the size of one shell pane. */
export const CAPIZ = { tile: 2.4, pane: 0.15 };

/** Capiz-shell window: small white, translucent panes, each a little different, in a white lattice. */
export function capizTexture() {
  const S = 1024;
  const n = CAPIZ.tile / CAPIZ.pane;
  const c = S / n;
  const { el, g } = canvas(S, S);
  const rnd = seeded(8);
  g.fillStyle = "#fbf8f0";
  g.fillRect(0, 0, S, S);
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const l = 63 + rnd() * 12;
      const px = x * c + 7;
      const py = y * c + 7;
      const w = c - 14;
      const pearl = g.createRadialGradient(px + w * rnd(), py + w * rnd(), 2, px + w / 2, py + w / 2, w);
      pearl.addColorStop(0, `hsl(${40 + rnd() * 14} 20% ${l + 5}%)`);
      pearl.addColorStop(1, `hsl(${190 + rnd() * 30} 9% ${l - 8}%)`);
      g.fillStyle = pearl;
      g.fillRect(px, py, w, w);
      // The bar above and to the left shades each pane.
      g.fillStyle = "rgba(70,72,70,.42)";
      g.fillRect(px, py, w, 4);
      g.fillRect(px, py, 4, w);
    }
  }
  return texture(el);
}

/** Dark rain streaks that run down from a ledge; transparent everywhere else. */
export function streakTexture() {
  const { el, g } = canvas(1024, 256);
  const rnd = seeded(41);
  const wash = g.createLinearGradient(0, 0, 0, 90);
  wash.addColorStop(0, "rgba(38,35,30,.5)");
  wash.addColorStop(1, "rgba(38,35,30,0)");
  g.fillStyle = wash;
  g.fillRect(0, 0, 1024, 90);
  for (let i = 0; i < 150; i++) {
    const x = rnd() * 1024;
    const w = 4 + rnd() * 22;
    const h = 50 + rnd() * rnd() * 200;
    const run = g.createLinearGradient(0, 0, 0, h);
    run.addColorStop(0, `rgba(36,33,28,${0.1 + rnd() * 0.24})`);
    run.addColorStop(1, "rgba(36,33,28,0)");
    g.fillStyle = run;
    g.beginPath();
    g.moveTo(x - w, 0);
    g.lineTo(x + w, 0);
    g.lineTo(x + w * 0.35, h);
    g.lineTo(x - w * 0.35, h);
    g.fill();
  }
  return texture(el);
}

/** Carved wooden door leaf: framed panels of scrolling vines, with a matching height map. */
export function doorTexture() {
  const [W, H] = [512, 1536];
  const c = canvas(W, H);
  const b = canvas(W, H);
  const rnd = seeded(31);
  c.g.fillStyle = "#7d4524";
  c.g.fillRect(0, 0, W, H);
  for (let i = 0; i < 700; i++) {
    c.g.fillStyle = `rgba(${rnd() > 0.5 ? "50,22,8" : "176,108,64"},${rnd() * 0.16})`;
    c.g.fillRect(rnd() * W, 0, 1 + rnd() * 2, H);
  }
  b.g.fillStyle = "#777";
  b.g.fillRect(0, 0, W, H);
  const carve = (g: CanvasRenderingContext2D, colour: string, dx: number, dy: number) => {
    g.save();
    g.translate(dx, dy);
    g.strokeStyle = g.fillStyle = colour;
    g.lineCap = "round";
    for (let p = 0; p < 4; p++) {
      const y = 40 + p * 374;
      g.lineWidth = 12;
      g.strokeRect(40, y, 432, 334);
      g.lineWidth = 4;
      g.strokeRect(62, y + 22, 388, 290);
      // A rosette, and four scrolls with leaves growing out of it.
      const cy = y + 167;
      for (let k = 0; k < 8; k++) {
        g.beginPath();
        g.ellipse(256 + Math.cos((k * Math.PI) / 4) * 24, cy + Math.sin((k * Math.PI) / 4) * 24, 17, 8, (k * Math.PI) / 4, 0, 7);
        g.fill();
      }
      for (const sx of [-1, 1]) {
        for (const sy of [-1, 1]) {
          g.lineWidth = 9;
          g.beginPath();
          for (let a = 0; a < 11; a += 0.2) {
            const r = 4 + a * 5;
            g.lineTo(256 + sx * (118 + Math.cos(a) * r), cy + sy * (72 + Math.sin(a) * r));
          }
          g.stroke();
          for (let k = 0; k < 5; k++) {
            const a = 6 + k * 1.05;
            const r = 14 + a * 5;
            g.beginPath();
            g.ellipse(256 + sx * (118 + Math.cos(a) * r), cy + sy * (72 + Math.sin(a) * r), 18, 7, sx * sy * (a + 0.5), 0, 7);
            g.fill();
          }
        }
      }
    }
    g.restore();
  };
  carve(c.g, "#43200d", 4, 5);
  carve(c.g, "#b97a4b", -2, -3);
  carve(c.g, "#935430", 0, 0);
  carve(b.g, "#f2f2f2", 0, 0);
  return { map: texture(c.el, { repeat: false }), bump: texture(b.el, { srgb: false, repeat: false }) };
}

/** Letter height that makes `text` exactly `width` wide, never taller than `max`. */
function fit(g: CanvasRenderingContext2D, text: string, font: (px: number) => string, width: number, max: number) {
  g.font = font(100);
  const px = Math.min(max, (width / g.measureText(text).width) * 100);
  g.font = font(px);
}

/** The builders' stone in the pediment: a pale block with the letters cut into it, after photographs. */
export function plaqueTexture() {
  const W = 1024;
  const H = Math.round((W * PLAQUE.h) / PLAQUE.w);
  const { el, g } = canvas(W, H);
  const { el: bumpEl, g: h } = canvas(W, H);
  const rnd = seeded(1885);
  g.fillStyle = "#dcd5c7";
  g.fillRect(0, 0, W, H);
  h.fillStyle = "#c8c8c8";
  h.fillRect(0, 0, W, H);
  // Weathered, finely pitted stone.
  for (let i = 0; i < 5200; i++) {
    const [x, y, r] = [rnd() * W, rnd() * H, 1 + rnd() * rnd() * 9];
    const light = rnd() > 0.5;
    g.fillStyle = light ? "rgba(236,227,208,.16)" : "rgba(120,106,84,.13)";
    h.fillStyle = light ? "rgba(225,225,225,.22)" : "rgba(130,130,130,.22)";
    for (const c of [g, h]) {
      c.beginPath();
      c.arc(x, y, r, 0, 7);
      c.fill();
    }
  }
  const lines = ["FR. J. GIRON", "DIRIGIO", "M. MAGPAYO", "CONSTRUYO", "1885"];
  const widths = [0.66, 0.41, 0.66, 0.66, 0.27];
  const step = (H * 0.76) / lines.length;
  const cut = (c: CanvasRenderingContext2D, color: string, dx: number, dy: number, thick: number) => {
    c.textAlign = "center";
    c.textBaseline = "alphabetic";
    c.lineJoin = "round";
    c.fillStyle = c.strokeStyle = color;
    c.lineWidth = thick;
    lines.forEach((line, i) => {
      fit(c, line, (px) => `400 ${px}px "Helvetica Neue", Arial, sans-serif`, W * widths[i], step * 0.94);
      const y = H * 0.12 + step * (i + 0.76);
      c.fillText(line, W / 2 + dx, y + dy);
      if (thick) c.strokeText(line, W / 2 + dx, y + dy);
    });
  };
  // The light comes from the upper left: the far edge of each cut catches it, the near edge is in shade.
  cut(g, "rgba(255,248,232,.7)", 4, 5, 1);
  cut(g, "#857965", 0, 0, 2);
  cut(g, "#6a5e4c", -2, -2, 0);
  cut(h, "#5a5a5a", 0, 0, 3);
  return { map: texture(el, { repeat: false }), bump: texture(bumpEl, { repeat: false, srgb: false }) };
}

/** What the 1940 marker says, line by line as it is cast, "Congess" included. */
const MARKER_TEXT = [
  "Barasoain was originally part of Malolos",
  "until its official separation on August 31,",
  "1859. In 1903 it became part of Malolos",
  "again. The old Church constructed by",
  "Rev. Francisco Royo, O.S.A., was destroyed",
  "by fire in May, 1884, but rebuilt by Rev. Juan",
  "Giron, O.S.A., in 1885. This Church was the",
  "seat of the Revolutionary Congress which",
  "convened from the middle of September,",
  "1898, to the last week of February, 1899,",
  "under the presidency of Pedro A. Paterno.",
  "Among the important measures passed by",
  "the Congess was the Malolos Constitution,",
  "drafted chiefly by Felipe G. Calderon.",
];

/**
 * Face of the cast iron marker beside the main door. The oval carries the committee's name but not its coat of
 * arms: this site does not reproduce government seals.
 */
export function markerTexture() {
  const W = 1024;
  const px = W / MARKER.w;
  const H = Math.round((MARKER.top - MARKER.bottom) * px);
  const { el, g } = canvas(W, H);
  const { el: bumpEl, g: h } = canvas(W, H);
  g.fillStyle = "#3a424b";
  g.fillRect(0, 0, W, H);
  h.fillStyle = "#707070";
  h.fillRect(0, 0, W, H);
  const Y = (m: number) => (MARKER.top - m) * px;
  const raised = (draw: (c: CanvasRenderingContext2D) => void) => {
    g.fillStyle = g.strokeStyle = "#f1f1ec";
    h.fillStyle = h.strokeStyle = "#ffffff";
    draw(g);
    draw(h);
  };
  // Raised rim around the panel.
  for (const [c, color] of [[g, "#59636d"], [h, "#a8a8a8"]] as const) {
    c.strokeStyle = color;
    c.lineWidth = 7;
    c.strokeRect(W * 0.075, Y(MARKER.h / 2 - 0.045), W * 0.85, (MARKER.h - 0.09) * px);
  }
  const small = (size: number) => `600 ${size}px Inter, "Helvetica Neue", Arial, sans-serif`;
  raised((c) => {
    c.textAlign = "center";
    c.textBaseline = "alphabetic";
    // Capitals with small capitals, as on the casting.
    const line = (text: string, y: number, width: number, max: number) => {
      const chars = [...text];
      const sizeOf = (ch: string) => (ch === ch.toUpperCase() ? 1 : 0.8);
      const measure = (size: number) =>
        chars.reduce((sum, ch) => {
          c.font = small(size * sizeOf(ch));
          return sum + c.measureText(ch.toUpperCase()).width + size * 0.045;
        }, 0);
      const size = Math.min(max, (width / measure(100)) * 100);
      let x = W / 2 - measure(size) / 2;
      c.textAlign = "left";
      for (const ch of chars) {
        c.font = small(size * sizeOf(ch));
        c.fillText(ch.toUpperCase(), x, y);
        x += c.measureText(ch.toUpperCase()).width + size * 0.045;
      }
    };
    const top = MARKER.h / 2;
    line("CHURCH OF BARASOAIN", Y(top - 0.115), W * 0.52, 50);
    MARKER_TEXT.forEach((t, i) => line(t, Y(top - 0.175 - i * 0.0475), W * 0.8, 41));
    line("1940", Y(-top - 0.095), W * 0.12, 54);
    // The oval and the name around it.
    const cy = Y(MARKER.crest);
    const [rx, ry] = [0.108 * px, 0.13 * px];
    c.lineWidth = 6;
    for (const k of [1, 0.62]) {
      c.beginPath();
      c.ellipse(W / 2, cy, rx * k, ry * k, 0, 0, 7);
      c.stroke();
    }
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.font = small(23);
    const name = [..."PHILIPPINES HISTORICAL COMMITTEE · "];
    name.forEach((ch, i) => {
      const a = (i / name.length) * Math.PI * 2 - Math.PI * 0.94;
      c.save();
      c.translate(W / 2 + Math.sin(a) * rx * 0.81, cy - Math.cos(a) * ry * 0.81);
      c.rotate(a);
      c.fillText(ch, 0, 0);
      c.restore();
    });
  });
  return { map: texture(el, { repeat: false }), bump: texture(bumpEl, { repeat: false, srgb: false }) };
}

/** Encaustic-style floor tiles for the nave. */
export function tileTexture() {
  const { el, g } = canvas(256, 256);
  g.fillStyle = "#efe3c6";
  g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 2; y++) {
    for (let x = 0; x < 2; x++) {
      const cx = x * 128 + 64;
      const cy = y * 128 + 64;
      g.fillStyle = "#d9b877";
      g.beginPath();
      g.moveTo(cx, cy - 46);
      g.lineTo(cx + 46, cy);
      g.lineTo(cx, cy + 46);
      g.lineTo(cx - 46, cy);
      g.fill();
      g.fillStyle = "#8f9a92";
      g.beginPath();
      g.arc(cx, cy, 13, 0, 7);
      g.fill();
      g.strokeStyle = "#cbbb98";
      g.lineWidth = 3;
      g.strokeRect(x * 128, y * 128, 128, 128);
    }
  }
  return texture(el);
}

/** White pillar with a gilded ornament panel. */
export function pillarTexture() {
  const { el, g } = canvas(128, 512);
  g.fillStyle = "#f7f3e9";
  g.fillRect(0, 0, 128, 512);
  g.strokeStyle = "#c79a45";
  g.lineWidth = 4;
  g.strokeRect(24, 24, 80, 464);
  // A climbing stem of paired leaves with a bud between each pair.
  g.fillStyle = "#c79a45";
  g.fillRect(62.5, 40, 3, 432);
  for (let i = 0; i < 9; i++) {
    const y = 62 + i * 48;
    for (const d of [-1, 1]) {
      g.beginPath();
      g.ellipse(64 + d * 17, y, 17, 6, -d * 0.6, 0, 7);
      g.fill();
    }
    g.beginPath();
    g.arc(64, y + 20, 5, 0, 7);
    g.fill();
  }
  return texture(el, { repeat: false });
}

/** Clay roof tiles: vertical runs with a shadow line at each lap. */
export function roofTexture() {
  const { el, g } = canvas(512, 512);
  const rnd = seeded(17);
  for (let x = 0; x < 16; x++) {
    for (let y = 0; y < 12; y++) {
      const l = 44 + rnd() * 9;
      const grad = g.createLinearGradient(x * 32, 0, x * 32 + 32, 0);
      grad.addColorStop(0, `hsl(10 48% ${l - 13}%)`);
      grad.addColorStop(0.5, `hsl(12 52% ${l + 7}%)`);
      grad.addColorStop(1, `hsl(10 48% ${l - 13}%)`);
      g.fillStyle = grad;
      g.fillRect(x * 32, y * 43, 32, 43);
      g.fillStyle = "rgba(70,20,10,.28)";
      g.fillRect(x * 32, y * 43, 32, 4);
    }
  }
  return texture(el);
}

/** Outline of one leaf lying along +x: a short stalk end, a rounded body and a drawn-out tip. */
function leafPath(g: CanvasRenderingContext2D, len: number, wide: number) {
  g.beginPath();
  g.moveTo(0, 0);
  g.bezierCurveTo(len * 0.12, -wide * 0.75, len * 0.5, -wide * 0.72, len * 0.78, -wide * 0.2);
  g.quadraticCurveTo(len * 0.9, -wide * 0.05, len, 0);
  g.quadraticCurveTo(len * 0.9, wide * 0.05, len * 0.78, wide * 0.2);
  g.bezierCurveTo(len * 0.5, wide * 0.72, len * 0.12, wide * 0.75, 0, 0);
  g.closePath();
}

function veins(g: CanvasRenderingContext2D, len: number, wide: number, colour: string, width: number) {
  g.strokeStyle = colour;
  g.lineWidth = width;
  g.beginPath();
  g.moveTo(0, 0);
  g.lineTo(len * 0.96, 0);
  g.stroke();
  g.lineWidth = width * 0.55;
  for (let k = 1; k < 6; k++) {
    const x = len * (0.08 + k * 0.125);
    const reach = wide * 0.42 * Math.sin(Math.PI * Math.min(1, 0.22 + k * 0.13));
    for (const s of [-1, 1]) {
      g.beginPath();
      g.moveTo(x, 0);
      g.quadraticCurveTo(x + len * 0.06, s * reach * 0.6, x + len * 0.15, s * reach);
      g.stroke();
    }
  }
}

/** A leafy branch on transparent ground: twigs with pointed leaves set along both sides. */
export function leafTexture(colors: string[], seed: number) {
  const { el, g } = canvas(512, 512);
  const rnd = seeded(seed);
  const leaf = (x: number, y: number, angle: number, len: number) => {
    const wide = len * (0.44 + rnd() * 0.1);
    g.save();
    g.translate(x, y);
    g.rotate(angle);
    leafPath(g, len, wide);
    g.fillStyle = colors[Math.floor(rnd() * colors.length)];
    g.fill();
    // One half catches less light, which shows the fold along the middle.
    g.save();
    g.clip();
    g.fillStyle = "rgba(30,50,20,.16)";
    g.fillRect(0, 0, len, wide);
    g.restore();
    veins(g, len, wide, "rgba(255,255,225,.5)", 2.4);
    g.restore();
  };
  for (const [turn, reach] of [[-0.95, 0.74], [0.95, 0.74], [-0.42, 0.9], [0.42, 0.9], [0, 1]]) {
    const a = -Math.PI / 2 + turn;
    const length = 400 * reach;
    g.strokeStyle = "#7d6a4c";
    g.lineWidth = 5;
    g.beginPath();
    g.moveTo(256, 490);
    g.lineTo(256 + Math.cos(a) * length, 490 + Math.sin(a) * length);
    g.stroke();
    for (let k = 1; k <= 6; k++) {
      const d = length * (0.2 + k * 0.125);
      for (const s of [-1, 1]) leaf(256 + Math.cos(a) * d, 490 + Math.sin(a) * d, a + s * (0.75 + rnd() * 0.35), 74 + rnd() * 22);
    }
    leaf(256 + Math.cos(a) * length * 0.93, 490 + Math.sin(a) * length * 0.93, a, 88);
  }
  return texture(el, { repeat: false });
}

/** Pale veined leaf surface for the falling leaves; each one is tinted when drawn. */
export function fallingLeafTexture() {
  const { el, g } = canvas(256, 128);
  g.fillStyle = "#f1ead6";
  g.fillRect(0, 0, 256, 128);
  g.fillStyle = "rgba(90,60,20,.12)";
  g.fillRect(0, 64, 256, 64);
  g.translate(0, 64);
  veins(g, 256, 128, "rgba(110,70,25,.75)", 5);
  return texture(el, { repeat: false });
}

/** Width of the canvas heading sewn to the hoist, as a share of the flag's height. */
export const FLAG_HEADING = 0.07;

/** The flag as it is sewn: a canvas heading with brass eyelets, then the 1:2 flag, blue stripe up, with its seams and hems. */
export function philippineFlagTexture() {
  const [W, H] = [1024, 512];
  const head = Math.round(H * FLAG_HEADING);
  const { el, g } = canvas(W + head, H);
  g.fillStyle = "#f1ece0";
  g.fillRect(0, 0, head, H);
  g.save();
  g.translate(head, 0);
  g.fillStyle = "#0038a8";
  g.fillRect(0, 0, W, H / 2);
  g.fillStyle = "#ce1126";
  g.fillRect(0, H / 2, W, H / 2);
  const tip = (H * Math.sqrt(3)) / 2;
  g.fillStyle = "#ffffff";
  g.beginPath();
  g.moveTo(0, 0);
  g.lineTo(tip, H / 2);
  g.lineTo(0, H);
  g.fill();
  // The sun: eight rays of three beams each, the middle beam longest.
  const [cx, cy] = [tip / 3, H / 2];
  g.fillStyle = "#fcd116";
  g.beginPath();
  g.arc(cx, cy, H * 0.092, 0, 7);
  g.fill();
  for (let k = 0; k < 8; k++) {
    for (const [off, reach] of [[-0.17, 0.165], [0, 0.195], [0.17, 0.165]]) {
      const a = (k * Math.PI) / 4 + off;
      g.beginPath();
      g.moveTo(cx + Math.cos(a - 0.075) * H * 0.1, cy + Math.sin(a - 0.075) * H * 0.1);
      g.lineTo(cx + Math.cos(a) * H * reach, cy + Math.sin(a) * H * reach);
      g.lineTo(cx + Math.cos(a + 0.075) * H * 0.1, cy + Math.sin(a + 0.075) * H * 0.1);
      g.fill();
    }
  }
  // Three stars, each pointing into its corner of the triangle.
  for (const [vx, vy] of [[0, 0], [tip, H / 2], [0, H]]) {
    const a = Math.atan2(vy - cy, vx - cx);
    const d = Math.hypot(vx - cx, vy - cy) * 0.79;
    g.beginPath();
    for (let k = 0; k < 10; k++) {
      const r = H * (k % 2 ? 0.0195 : 0.051);
      g.lineTo(cx + Math.cos(a) * d + Math.cos(a + (k * Math.PI) / 5) * r, cy + Math.sin(a) * d + Math.sin(a + (k * Math.PI) / 5) * r);
    }
    g.fill();
  }
  // Seams where the panels are joined, and four rows of stitching along the fly hem.
  const seam = (x0: number, y0: number, x1: number, y1: number, dark = 0.2) => {
    for (const [off, tone] of [[0, `rgba(10,14,40,${dark})`], [3, "rgba(255,255,255,.16)"]] as const) {
      g.strokeStyle = tone;
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(x0, y0 + off);
      g.lineTo(x1, y1 + off);
      g.stroke();
    }
  };
  seam(tip, H / 2, W, H / 2);
  seam(0, 0, tip, H / 2, 0.14);
  seam(0, H, tip, H / 2, 0.14);
  seam(0, 6, W, 6);
  seam(0, H - 10, W, H - 10);
  g.setLineDash([6, 4]);
  g.lineWidth = 1.5;
  g.strokeStyle = "rgba(255,255,255,.4)";
  for (let k = 0; k < 4; k++) {
    g.beginPath();
    g.moveTo(W - 8 - k * 8, 0);
    g.lineTo(W - 8 - k * 8, H);
    g.stroke();
  }
  g.setLineDash([]);
  g.restore();
  // The heading's own seam and its eyelets.
  g.fillStyle = "rgba(60,50,35,.35)";
  g.fillRect(head - 3, 0, 2, H);
  for (const y of [22, H - 22]) {
    for (const [r, c] of [[12, "#c99a3c"], [5.5, "#4b3a1c"]] as const) {
      g.fillStyle = c;
      g.beginPath();
      g.arc(head / 2, y, r, 0, 7);
      g.fill();
    }
  }
  return texture(el, { repeat: false });
}

/** A fine plain weave, as a height map. */
export function weaveTexture() {
  const S = 64;
  const { el, g } = canvas(S, S);
  for (let y = 0; y < S; y += 4) {
    for (let x = 0; x < S; x += 4) {
      g.fillStyle = ((x + y) / 4) % 2 ? "#9a9a9a" : "#666";
      g.fillRect(x, y, 4, 4);
      g.fillStyle = "#333";
      g.fillRect(x, y, 4, 1);
    }
  }
  return texture(el, { srgb: false });
}

/** Old, furrowed bark: long broken ridges, with a matching height map. The grain runs along u. */
export function barkTexture() {
  const S = 512;
  const c = canvas(S, S);
  const b = canvas(S, S);
  const rnd = seeded(63);
  c.g.fillStyle = "#85786a";
  c.g.fillRect(0, 0, S, S);
  b.g.fillStyle = "#666";
  b.g.fillRect(0, 0, S, S);
  for (let i = 0; i < 620; i++) {
    const x = rnd() * S;
    const y = rnd() * S;
    const len = 30 + rnd() * 120;
    const deep = rnd() > 0.5;
    const w = 2 + rnd() * 6;
    const bend = (rnd() - 0.5) * 22;
    for (const [g, dark, light] of [[c.g, "rgba(52,42,33,.42)", "rgba(178,166,148,.3)"], [b.g, "rgba(0,0,0,.6)", "rgba(255,255,255,.45)"]] as const) {
      g.strokeStyle = deep ? dark : light;
      g.lineWidth = w;
      g.lineCap = "round";
      // Drawn again one tile over so the bark repeats without a seam.
      for (const [ox, oy] of [[0, 0], [-S, 0], [0, -S], [0, S]]) {
        g.beginPath();
        g.moveTo(x + ox, y + oy);
        g.quadraticCurveTo(x + ox + len / 2, y + oy + bend, x + ox + len, y + oy);
        g.stroke();
      }
    }
  }
  speckle(c.g, S, S, 3000, rnd, 0.2);
  return { map: texture(c.el), bump: texture(b.el, { srgb: false }) };
}
