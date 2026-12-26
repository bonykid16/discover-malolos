import * as THREE from "three";
import { canvas, leafTexture, roofTexture, seeded, speckle, texture } from "./barasoain-textures";
import { Builder } from "./builder";

/*
 * Malolos Cathedral, the Minor Basilica of the Immaculate Conception, after the photograph on its page (National
 * Historical Commission of the Philippines, public domain) and other views of its front. The length and width of the
 * nave come from OpenStreetMap; heights are judged by eye. Coats of arms are left as plain shields, and the sides,
 * which no photograph shows closely, are plain. The statue on the tower is sculpted by scripts/build-statue.mjs.
 *
 * Metres. The middle of the façade is at 0,0 and the nave runs along -z. The convent is at -x, the bell tower at +x.
 */
type P = [number, number];

/** Painted plaster, a little weathered. */
function plasterTexture() {
  const { el, g } = canvas(1024, 1024);
  const rnd = seeded(1859);
  g.fillStyle = "#c6bda2";
  g.fillRect(0, 0, 1024, 1024);
  speckle(g, 1024, 1024, 9000, rnd, 0.07);
  for (let i = 0; i < 60; i++) {
    const [x, y, r] = [rnd() * 1024, rnd() * 1024, 60 + rnd() * 160];
    const patch = g.createRadialGradient(x, y, 0, x, y, r);
    patch.addColorStop(0, `rgba(${rnd() > 0.5 ? "116,106,84" : "232,225,204"},.09)`);
    patch.addColorStop(1, "rgba(200,190,160,0)");
    g.fillStyle = patch;
    g.fillRect(0, 0, 1024, 1024);
  }
  return texture(el);
}

/** The convent's old stone, left bare at street level. */
function oldStoneTexture() {
  const { el, g } = canvas(512, 512);
  const rnd = seeded(77);
  g.fillStyle = "#6f675b";
  g.fillRect(0, 0, 512, 512);
  for (let r = 0; r < 8; r++) {
    for (let c = -1; c < 5; c++) {
      g.fillStyle = `hsl(${34 + rnd() * 8} ${9 + rnd() * 6}% ${40 + rnd() * 15}%)`;
      g.fillRect(c * 112 + (r % 2) * 56 + 3, r * 64 + 3, 106, 58);
    }
  }
  speckle(g, 512, 512, 6000, rnd, 0.25);
  return texture(el);
}

/** Paving of the plaza: grey bricks with a row of red diamonds. */
function plazaTexture() {
  const S = 768;
  const { el, g } = canvas(S, S);
  const rnd = seeded(9);
  g.fillStyle = "#7f7b77";
  g.fillRect(0, 0, S, S);
  for (let r = 0; r < 24; r++) {
    for (let c = -1; c < 12; c++) {
      const [x, y] = [c * 64 + (r % 2) * 32, r * 32];
      // Measured around the repeat, so the diamonds meet at the edges.
      const far = Math.abs((((x + 32) % S) + S) % S - S / 2) + Math.abs(y + 16 - S / 2);
      g.fillStyle = far < 215 ? `hsl(${8 + rnd() * 8} ${19 + rnd() * 6}% ${47 + rnd() * 8}%)` : `hsl(${40 + rnd() * 40} 4% ${55 + rnd() * 9}%)`;
      g.fillRect(x + 1.5, y + 1.5, 61, 29);
    }
  }
  speckle(g, S, S, 5000, rnd, 0.12);
  return texture(el);
}

/**
 * Stained glass after what photographs show of the façade windows: in the middle a figure in white with a blue mantle
 * above clouds, at the sides figures in blue, each inside a bright green border. The drawing is ours.
 */
function stainedGlass(middle: boolean) {
  const [W, H] = [384, middle ? 588 : 480];
  const { el, g } = canvas(W, H);
  const rnd = seeded(middle ? 8 : 12);
  const pick = (a: string[]) => a[Math.floor(rnd() * a.length)];
  const lead = "#14161c";
  const blob = (fill: string, d: string, line = 5) => {
    const p = new Path2D(d);
    g.fillStyle = fill;
    g.fill(p);
    g.lineWidth = line;
    g.strokeStyle = lead;
    g.lineJoin = "round";
    g.stroke(p);
  };
  g.fillStyle = "#1f4fa8";
  g.fillRect(0, 0, W, H);
  // Rays of coloured light behind the figure.
  const [cx, cy] = [W / 2, middle ? 180 : 150];
  const rays = middle ? ["#2d6fd2", "#1b4fae", "#4c94e6", "#f0b83c", "#3a7fd8", "#17408f"] : ["#2a5fc0", "#6a3fa6", "#c43a4e", "#1d4a9e", "#3f8fd6", "#e2a336"];
  for (let i = 0; i < 28; i++) {
    const [a, b] = [(i / 28) * Math.PI * 2, ((i + 1) / 28) * Math.PI * 2];
    for (const [r0, r1] of [[0, 120], [120, 230], [230, 620]]) {
      g.beginPath();
      g.arc(cx, cy, r1, a, b);
      g.arc(cx, cy, r0, b, a, true);
      g.closePath();
      g.fillStyle = r0 ? pick(rays) : pick(["#ffd76a", "#ffc23d", "#ffe59a"]);
      g.fill();
      g.lineWidth = 3;
      g.strokeStyle = lead;
      g.stroke();
    }
  }
  const person = (x: number, y: number, k: number, robe: string, mantle: string, flip = 1) => {
    g.save();
    g.translate(x, y);
    g.scale(k * flip, k);
    blob("#ffdc74", "M0 -8 m-36 0 a36 36 0 1 0 72 0 a36 36 0 1 0 -72 0");
    blob(mantle, "M-20 -26 Q0 -48 20 -26 Q34 6 58 44 Q74 130 66 262 L-66 262 Q-74 130 -58 44 Q-34 6 -20 -26Z");
    blob(robe, "M-22 26 Q0 40 22 26 Q34 120 44 262 L-44 262 Q-34 120 -22 26Z", 4);
    for (const l of ["M-8 110 Q-14 190 -20 262", "M10 110 Q12 190 18 262"]) blob("rgba(0,0,0,0)", l, 3);
    blob("#f3cda6", "M-15 -10 Q-15 -30 0 -30 Q15 -30 15 -10 Q14 14 0 18 Q-14 14 -15 -10Z", 3);
    blob("#f3cda6", "M-12 84 L0 54 L12 84 L0 98Z", 3);
    blob(mantle, "M-56 60 Q-40 104 -8 96 L-12 82 Q-32 76 -38 42Z", 4);
    blob(mantle, "M56 60 Q40 104 8 96 L12 82 Q32 76 38 42Z", 4);
    g.restore();
  };
  if (middle) person(cx, 170, 1.12, "#f6f3e8", "#2f7de0");
  else {
    person(128, 176, 0.86, "#9cc7f2", "#245fc4");
    person(262, 190, 0.82, "#f2ead8", "#3b7ad2", -1);
    blob("#d8374b", "M192 62 Q214 34 230 60 Q250 84 216 104 Q192 122 168 104 Q134 84 154 60 Q170 34 192 62Z");
  }
  // Clouds and roses at the foot.
  for (let r = 0; r < 4; r++) {
    for (let i = -1; i < 9; i++) {
      const [x, y, q] = [i * 48 + (r % 2) * 24 + rnd() * 10, H - 128 + r * 34, 26 + rnd() * 7];
      const tone = r > 1 && rnd() > 0.72 ? "#d2394a" : pick(middle ? ["#dcebf2", "#b9d8e8", "#f1f4ee", "#a9d3c6"] : ["#bfe6cf", "#7fd19c", "#e3f1e6", "#4fbf7d"]);
      blob(tone, `M${x - q} ${y} a${q} ${q} 0 1 0 ${q * 2} 0 a${q} ${q} 0 1 0 ${-q * 2} 0Z`, 4);
    }
  }
  // Small panes: uneven tone and thin lead between them.
  const data = g.getImageData(0, 0, W, H);
  const px = data.data;
  const C = 27;
  const cols = Math.ceil(W / C) + 2;
  const seeds = Array.from({ length: cols * (Math.ceil(H / C) + 2) }, (_, i) => [((i % cols) - 1 + 0.15 + rnd() * 0.7) * C, (Math.floor(i / cols) - 1 + 0.15 + rnd() * 0.7) * C, 0.74 + rnd() * 0.5]);
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      let [a, b, tone] = [1e9, 1e9, 1];
      const at = (Math.floor(y / C) + 1) * cols + Math.floor(x / C) + 1;
      for (const o of [-cols - 1, -cols, -cols + 1, -1, 0, 1, cols - 1, cols, cols + 1]) {
        const q = seeds[at + o];
        if (!q) continue;
        const d = (q[0] - x) ** 2 + (q[1] - y) ** 2;
        if (d < a) [b, a, tone] = [a, d, q[2]];
        else if (d < b) b = d;
      }
      const m = Math.sqrt(b) - Math.sqrt(a) < 2.4 ? 0.22 : tone;
      const i = (y * W + x) * 4;
      for (let c = 0; c < 3; c++) px[i + c] *= m;
    }
  }
  g.putImageData(data, 0, 0);
  // The green border, following the head of the window, then the iron bars.
  const w = 34;
  const edge = new Path2D();
  const inner = new Path2D();
  const head = (p: Path2D, o: number) => {
    p.moveTo(o, H - o);
    p.lineTo(o, middle ? W / 2 : 78);
    p.ellipse(W / 2, middle ? W / 2 : 78, W / 2 - o, (middle ? W / 2 : 78) - o, 0, Math.PI, Math.PI * 2);
    p.lineTo(W - o, H - o);
    p.closePath();
  };
  edge.rect(0, 0, W, H);
  head(edge, w);
  head(inner, w);
  g.fillStyle = middle ? "#b9d44a" : "#35c878";
  g.fill(edge, "evenodd");
  g.lineWidth = 7;
  g.strokeStyle = lead;
  g.stroke(inner);
  g.lineWidth = 3;
  for (let y = 24; y < H; y += 46) {
    for (const x of [0, W - w]) {
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + w, y);
      g.stroke();
    }
  }
  g.fillStyle = "#0d0e12";
  for (const f of [1 / 3, 2 / 3]) g.fillRect(W * f - 4, 0, 8, H);
  for (const f of [0.25, 0.5, 0.75]) g.fillRect(0, H * f - 4, W, 8);
  return texture(el, { repeat: false });
}

/** The sculpted statue: 5.4 units tall, standing on y = 0 and facing +z. */
async function loadStatue() {
  const file = await fetch("/models/cathedral-statue.bin");
  if (!file.ok || !file.body) throw new Error(`Statue: ${file.status}`);
  const raw = await new Response(file.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();
  const [points, corners] = new Uint32Array(raw, 0, 2);
  const at = new Int16Array(raw, 8, points * 4);
  const facing = new Int8Array(raw, 8 + points * 8, points * 4);
  const [position, normal, color] = [new Float32Array(points * 3), new Float32Array(points * 3), new Float32Array(points * 3)];
  for (let i = 0; i < points; i++) {
    // Hollows are darker, as they are on the weathered statue.
    const open = at[i * 4 + 3] / 32767;
    for (let a = 0; a < 3; a++) {
      position[i * 3 + a] = at[i * 4 + a] / 5000;
      normal[i * 3 + a] = facing[i * 4 + a] / 127;
      color[i * 3 + a] = 0.12 + 0.88 * open ** 1.7;
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(position, 3));
  geo.setAttribute("normal", new THREE.BufferAttribute(normal, 3));
  geo.setAttribute("color", new THREE.BufferAttribute(color, 3));
  geo.setIndex(new THREE.BufferAttribute(new Uint16Array(raw, 8 + points * 12, corners), 1));
  return geo;
}

export async function buildCathedral(): Promise<THREE.Group> {
  const statue = await loadStatue();
  const group = new THREE.Group();
  const b = new Builder();
  const mat = (o: THREE.MeshStandardMaterialParameters, tile?: number) => Object.assign(new THREE.MeshStandardMaterial({ roughness: 0.92, ...o }), { userData: { tile } });
  const wall = mat({ map: plasterTexture() }, 9);
  const white = mat({ color: 0xf5f4f0 });
  const shade = mat({ color: 0xdedbd2 });
  const dark = mat({ color: 0x25272a, roughness: 0.4 });
  const iron = mat({ color: 0x17191b, roughness: 0.6 });
  const stone = mat({ map: oldStoneTexture() }, 3.4);
  const tiles = mat({ map: roofTexture(), color: 0xe0a59c, roughness: 0.8 }, 2.4);
  const roof = mat({ color: 0xc08a72, roughness: 0.85 });
  const wood = mat({ color: 0x5a3020, roughness: 0.7 });
  const panel = mat({ color: 0x74412c, roughness: 0.7 });
  const brick = mat({ color: 0x8a5a48 });
  const marble = mat({ color: 0xe0e1de, roughness: 0.85, vertexColors: true });
  const silver = mat({ color: 0xc4cad0, roughness: 0.42, metalness: 0.35 });

  /* ---- parts, drawn on a wall: x along it, z out of it ---- */
  const solid = (pts: P[], holes: THREE.Path[], depth: number, m: THREE.Material, z = 0) => {
    const s = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)));
    s.holes.push(...holes);
    b.add(new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 20 }), m, [0, 0, z]);
  };
  /** A door or window with a round (rise = half the width) or flatter head. */
  const arch = (x: number, y: number, w: number, spring: number, rise = w / 2) => {
    const p = new THREE.Path();
    p.moveTo(x - w / 2, y);
    p.lineTo(x + w / 2, y);
    p.lineTo(x + w / 2, spring);
    p.absellipse(x, spring, w / 2, rise, 0, Math.PI, false, 0);
    p.lineTo(x - w / 2, y);
    return p;
  };
  /** The white surround of such an opening. */
  const surround = (x: number, y: number, w: number, spring: number, t: number, depth: number, z: number, rise = w / 2) => {
    const s = new THREE.Shape(arch(x, y, w + t * 2, spring, rise + t).getPoints(20));
    s.holes.push(arch(x, y, w, spring, rise));
    b.add(new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 20 }), white, [0, 0, z]);
  };
  /** Dark glass in lead behind an opening. */
  const glass = (x: number, y: number, w: number, h: number, z: number, step = 0.32) => {
    b.box(dark, [w, h, 0.05], [x, y + h / 2, z]);
    for (let i = 1; i < Math.round(w / step); i++) b.box(iron, [0.03, h, 0.04], [x - w / 2 + (i * w) / Math.round(w / step), y + h / 2, z + 0.04]);
    for (let i = 1; i < Math.round(h / step); i++) b.box(iron, [w, 0.03, 0.04], [x, y + (i * h) / Math.round(h / step), z + 0.04]);
  };
  /** A moulding that follows a line. */
  const ribbon = (pts: P[], h: number, depth: number, z: number, m: THREE.Material = white) =>
    solid([...pts, ...[...pts].reverse().map(([x, y]): P => [x, y + h])], [], depth, m, z);
  /** A cornice in three steps, each standing out a little more. */
  const cornice = (x0: number, x1: number, y: number, out: number, z = 0) => {
    const [mid, len] = [(x0 + x1) / 2, x1 - x0];
    for (const [k, h, f] of [[0, 0.16, 0.45], [0.16, 0.14, 0.75], [0.3, 0.17, 1]]) b.box(white, [len + out * f * 2, h, out * f], [mid, y + k + h / 2, z + (out * f) / 2]);
  };
  const column = (x: number, y0: number, y1: number, r: number, z: number) => {
    const h = y1 - y0;
    b.add(new THREE.CylinderGeometry(r * 0.86, r, h - 0.5, 20), white, [x, y0 + 0.25 + (h - 0.5) / 2, z]);
    b.box(white, [r * 2.5, 0.14, r * 2.5], [x, y0 + 0.07, z]);
    b.add(new THREE.CylinderGeometry(r * 1.16, r * 1.2, 0.14, 20), white, [x, y0 + 0.21, z]);
    b.add(new THREE.CylinderGeometry(r * 0.96, r * 0.96, 0.07, 20), white, [x, y1 - 0.5, z]);
    b.add(new THREE.CylinderGeometry(r * 1.16, r * 0.9, 0.16, 20), white, [x, y1 - 0.22, z]);
    b.box(white, [r * 2.45, 0.14, r * 2.45], [x, y1 - 0.07, z]);
  };
  const lathe = (pts: P[], n = 16) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), n);
  const vase = lathe([[0, 0], [0.42, 0], [0.42, 0.12], [0.2, 0.2], [0.17, 0.42], [0.3, 0.6], [0.46, 1.02], [0.47, 1.18], [0.56, 1.24], [0.56, 1.34], [0.36, 1.42], [0.3, 1.58], [0.1, 1.68], [0, 1.7]], 12);
  const urn = (x: number, y: number, z: number, k = 1) => {
    b.box(white, [1.25 * k, 0.16 * k, 1.1 * k], [x, y + 0.08 * k, z]);
    b.box(white, [0.95 * k, 0.16 * k, 0.9 * k], [x, y + 0.24 * k, z]);
    b.add(vase, white, [x, y + 0.32 * k, z], [0, 0, 0], [k, k, k]);
  };
  const balusterShape = lathe([[0.07, 0], [0.07, 0.07], [0.045, 0.12], [0.1, 0.28], [0.08, 0.38], [0.04, 0.52], [0.07, 0.6]], 8);
  const balusters = (x0: number, x1: number, y: number, z: number, h = 0.85) => {
    const n = Math.max(2, Math.round((x1 - x0) / 0.27));
    b.box(white, [x1 - x0, 0.1, 0.24], [(x0 + x1) / 2, y + 0.05, z]);
    b.box(white, [x1 - x0, 0.12, 0.28], [(x0 + x1) / 2, y + h - 0.06, z]);
    for (let i = 0; i < n; i++) b.add(balusterShape, white, [x0 + ((i + 0.5) * (x1 - x0)) / n, y + 0.1, z], [0, 0, 0], [1, (h - 0.22) / 0.6, 1]);
  };
  const shield = (x: number, y: number, k: number, z: number) => {
    const s = (m: number): P[] => [[-0.5, 0.6], [0.5, 0.6], [0.5, -0.1], [0.34, -0.42], [0, -0.66], [-0.34, -0.42], [-0.5, -0.1]].map(([u, v]) => [x + u * k * m, y + v * k * m]);
    solid(s(1), [], 0.1, white, z);
    solid(s(0.78), [], 0.03, shade, z + 0.1);
  };
  const cross = (x: number, y: number, z: number, h: number, t: number, m: THREE.Material) => {
    b.box(m, [t, h, t], [x, y + h / 2, z]);
    b.box(m, [h * 0.58, t, t], [x, y + h * 0.66, z]);
  };

  /* ---- façade ---- */
  const HALF = 9.95;
  // The top line dips between the outer columns and the pediment.
  const dip = new THREE.CatmullRomCurve3([[8.3, 15.3], [7.3, 15.05], [6.3, 14.85], [5.4, 15.15], [4.6, 15.75]].map(([x, y]) => new THREE.Vector3(x, y, 0))).getPoints(22).map((v): P => [v.x, v.y]);
  const right: P[] = [[HALF, 15.3], ...dip];
  const left = right.map(([x, y]): P => [-x, y]).reverse();
  const doors = [arch(0, 0, 3.4, 2.75), arch(-6.45, 0, 2.3, 2.6), arch(6.45, 0, 2.3, 2.6)];
  const windows = [arch(0, 8.35, 1.7, 10.05), arch(-6.2, 8.45, 1.6, 10.15, 0.32), arch(6.2, 8.45, 1.6, 10.15, 0.32)];
  solid([[-HALF, 0], [HALF, 0], ...right, [0, 18.4], ...left], [...doors, ...windows], 0.9, wall, -0.9);
  b.box(wall, [HALF * 2, 14.5, 0.3], [0, 7.25, -4]);
  b.box(dark, [HALF * 2 - 1, 7, 0.2], [0, 3.5, -3.4]); // the dimness inside the doors
  const stained = (x: number, y: number, w: number, h: number, m: THREE.Material) => b.add(new THREE.PlaneGeometry(w, h), m, [x, y + h / 2, -0.3]);
  const pane = (middle: boolean) => {
    const map = stainedGlass(middle);
    return mat({ map, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: 0.55, roughness: 0.25 });
  };
  stained(0, 8.35, 1.7, 2.6, pane(true));
  const sides = pane(false);
  for (const s of [-1, 1]) stained(s * 6.2, 8.45, 1.6, 2.02, sides);

  /** Panelled double doors under a round head. */
  const doorLeaves = (x: number, w: number, spring: number, rise: number) => {
    b.add(new THREE.ShapeGeometry(new THREE.Shape(arch(x, 0, w, spring, rise).getPoints(16))), wood, [0, 0, -0.55]);
    b.box(iron, [0.04, spring + rise, 0.03], [x, (spring + rise) / 2, -0.54]);
    for (const s of [-1, 1]) for (const [y, h] of [[0.75, 0.9], [1.95, 1.1], [spring + 0.35, 0.5]]) {
      b.box(panel, [w * 0.33, h, 0.06], [x + s * w * 0.24, y, -0.53]);
    }
  };
  doorLeaves(0, 3.4, 2.75, 1.7);
  surround(0, 0, 3.4, 2.75, 0.42, 0.24, 0);
  b.box(white, [0.5, 0.62, 0.36], [0, 4.72, 0.16]);
  b.box(white, [1.1, 0.36, 0.2], [0, 5.25, 0.08]);
  shield(0, 6.12, 0.82, 0);
  for (const s of [-1, 1]) {
    b.box(white, [0.62, 0.34, 0.3], [s * 1.98, 2.62, 0.14]);
    surround(s * 6.45, 0, 2.3, 2.6, 0.27, 0.18, 0);
    b.box(white, [0.44, 0.26, 0.24], [s * 7.74, 2.5, 0.11]);
    b.box(white, [0.44, 0.26, 0.24], [s * 5.16, 2.5, 0.11]);
    shield(s * 6.45, 5.05, 0.92, 0);
    surround(s * 6.2, 8.3, 1.6, 10.15, 0.27, 0.14, 0, 0.32);
    doorLeaves(s * 6.45, 2.3, 2.6, 1.15);
  }
  // Mouldings: a thin band and the long cornice between the storeys.
  b.box(white, [HALF * 2, 0.16, 0.16], [0, 6.95, 0.06]);
  cornice(-HALF, HALF, 7.72, 0.55);
  for (const side of [right, left]) {
    ribbon(side, 0.2, 0.35, -0.2);
    ribbon(side.map(([x, y]): P => [x, y + 0.2]), 0.26, 0.8, -0.35);
    ribbon(side.map(([x, y]): P => [x, y - 1.15]), 0.13, 0.12, 0);
  }

  // Columns in two storeys: one at each outer corner, pairs beside the middle.
  for (const s of [-1, 1]) {
    for (const [mid, width, xs] of [[s * 9.15, 1.15, [0]], [s * 3.22, 2.15, [-0.53, 0.53]]] as [number, number, number[]][]) {
      b.box(wall, [width + 0.35, 15.1, 0.22], [mid, 7.55, 0.08]);
      b.box(white, [width, 1.25, 1.15], [mid, 0.625, 0.56]);
      b.box(white, [width + 0.14, 0.14, 1.28], [mid, 1.25, 0.58]);
      b.box(white, [width - 0.05, 0.95, 0.98], [mid, 7.15, 0.48]);
      cornice(mid - width / 2, mid + width / 2, 7.72, 0.62, 0.6);
      b.box(white, [width, 0.95, 1.05], [mid, 8.66, 0.52]);
      b.box(white, [width + 0.1, 0.1, 1.14], [mid, 9.14, 0.55]);
      b.box(white, [width - 0.05, 1.15, 0.95], [mid, 14.72, 0.46]);
      for (const x of xs) {
        column(mid + x, 1.32, 6.7, 0.39, 0.56);
        column(mid + x, 9.18, 14.2, 0.36, 0.52);
      }
    }
    cornice(s * 9.15 - 0.6, s * 9.15 + 0.6, 15.28, 0.7, 0.55);
    b.box(white, [1.9, 0.12, 1.7], [s * 9.15, 15.8, 0.1]);
    urn(s * 9.15, 15.84, 0.1, 1.08);
    // Inner urns on tall piers behind the pediment.
    b.box(wall, [1.65, 3.5, 1], [s * 3.45, 16.6, -0.75]);
    b.box(white, [1.85, 0.16, 1.2], [s * 3.45, 18.4, -0.75]);
    urn(s * 3.45, 18.46, -0.75, 1.05);
  }
  // Pediment.
  cornice(-4.65, 4.65, 15.42, 0.62, 0);
  cornice(-4.3, -2.15, 15.42, 0.62, 0.5);
  cornice(2.15, 4.3, 15.42, 0.62, 0.5);
  solid([[-4.7, 15.85], [4.7, 15.85], [0, 18.4]], [], 0.35, wall, -0.05);
  for (const s of [-1, 1]) {
    const slope: P[] = [[s * 5.15, 15.78], [0, 18.42]];
    ribbon(slope, 0.17, 0.55, 0);
    ribbon(slope.map(([x, y]): P => [x, y + 0.17]), 0.3, 1.05, -0.1);
    for (let i = 1; i < 22; i++) b.box(shade, [0.1, 0.1, 0.12], [s * 5 * (1 - i / 22), 15.76 + (2.6 * i) / 22, 0.6]);
  }
  b.add(new THREE.TorusGeometry(0.5, 0.13, 8, 24), white, [0, 16.95, 0.36], [0, 0, 0], [0.86, 1.1, 1]);
  b.add(new THREE.CircleGeometry(0.48, 24), dark, [0, 16.95, 0.33], [0, 0, 0], [0.86, 1.1, 1]);
  // The gable of the nave rises behind, with the cross at its top.
  solid([[-HALF, 14.4], [HALF, 14.4], [1.1, 19.45], [-1.1, 19.45]], [], 0.6, wall, -1.6);
  b.box(wall, [1.45, 3, 1.1], [0, 18.5, -0.95]);
  b.box(white, [1.7, 0.18, 1.35], [0, 20.05, -0.95]);
  b.add(lathe([[0.72, 0], [0.6, 0.22], [0.42, 0.5], [0.36, 0.7], [0.5, 0.9], [0.52, 1.12], [0.3, 1.35], [0.28, 1.6], [0.36, 1.7], [0, 1.72]], 16), white, [0, 20.12, -0.95]);
  cross(0, 21.8, -0.95, 1.75, 0.13, iron);

  // The window over the door in its own small frame, and the niche above it.
  surround(0, 8.25, 1.7, 10.05, 0.2, 0.16, 0);
  for (const s of [-1, 1]) {
    b.box(white, [0.62, 0.5, 0.5], [s * 1.3, 8.5, 0.24]);
    column(s * 1.3, 8.75, 11.75, 0.2, 0.28);
    b.box(white, [0.5, 0.3, 0.5], [s * 1.3, 11.88, 0.24]);
    b.add(new THREE.ConeGeometry(0.24, 0.62, 4), white, [s * 1.2, 12.95, 0.24], [0, Math.PI / 4, 0]);
    b.box(white, [0.42, 0.24, 0.42], [s * 1.2, 12.55, 0.24]);
    ribbon([[s * 1.85, 12.05], [s * 0.9, 12.3], [0, 12.62]], 0.2, 0.62, 0);
    b.box(white, [0.3, 2.35, 0.34], [s * 0.56, 13.85, 0.16]);
  }
  b.box(white, [3.3, 0.16, 0.55], [0, 12.02, 0.26]);
  solid([[-1.6, 12.05], [1.6, 12.05], [0, 12.62]], [], 0.3, wall, 0);
  b.box(dark, [0.84, 2, 0.08], [0, 13.75, 0.06]);
  surround(0, 12.8, 0.8, 14.35, 0.12, 0.26, 0);
  b.box(white, [1.6, 0.2, 0.45], [0, 15.08, 0.2]);

  const figure = (x: number, y: number, z: number, h: number) => {
    const m = new THREE.Mesh(statue, marble);
    m.position.set(x, y, z);
    m.scale.setScalar(h / 5.4);
    m.castShadow = m.receiveShadow = true;
    group.add(m);
  };
  figure(0, 12.9, 0.26, 1.62);

  /* ---- the nave behind, to its mapped length ---- */
  b.box(wall, [19, 14, 73], [0, 7, -40.5]);
  b.box(wall, [31, 13, 17.8], [0, 6.5, -45]);
  const gable = (w: number, len: number, y0: number, y1: number) => {
    const s = new THREE.Shape([new THREE.Vector2(-w / 2, y0), new THREE.Vector2(w / 2, y0), new THREE.Vector2(0, y1)]);
    return new THREE.ExtrudeGeometry(s, { depth: len, bevelEnabled: false });
  };
  b.add(gable(20, 75.5, 14, 18.7), roof, [0, 0, -77.2]);
  b.add(gable(18.6, 31.6, 13, 16.6), roof, [-15.8, 0, -45], [0, Math.PI / 2, 0]);
  // The crossing rises above the roofs and carries a white ribbed dome.
  b.box(wall, [15, 8, 15], [0, 15.4, -45]);
  b.box(white, [15.8, 0.35, 15.8], [0, 19.5, -45]);
  b.add(new THREE.CylinderGeometry(5.5, 7.3, 0.9, 40), white, [0, 20.1, -45]);
  b.add(new THREE.CylinderGeometry(5.25, 5.25, 0.9, 40), white, [0, 20.9, -45]);
  b.add(new THREE.SphereGeometry(5.1, 40, 16, 0, Math.PI * 2, 0, Math.PI / 2), white, [0, 21.3, -45], [0, 0, 0], [1, 0.92, 1]);
  for (let i = 0; i < 12; i++) b.add(new THREE.TorusGeometry(5.12, 0.07, 5, 24, Math.PI), shade, [0, 21.3, -45], [0, (i * Math.PI) / 12, 0], [1, 0.92, 1]);

  /* ---- bell tower ---- */
  const [tx, tz] = [14.5, -1.6];
  const tower = new THREE.Matrix4().makeTranslation(tx, 0, tz);
  const oct = (apothem: number, y0: number, y1: number, m: THREE.Material, top = apothem) => {
    const c = Math.cos(Math.PI / 8);
    const g = new THREE.CylinderGeometry(top / c, apothem / c, y1 - y0, 8, 1).toNonIndexed();
    g.computeVertexNormals();
    b.add(g, m, [0, (y0 + y1) / 2, 0], [0, Math.PI / 8, 0]);
  };
  const face = (i: number) => tower.clone().multiply(new THREE.Matrix4().makeRotationY((i * Math.PI) / 4));
  const corner = (i: number) => tower.clone().multiply(new THREE.Matrix4().makeRotationY((i * Math.PI) / 4 + Math.PI / 8));
  const stages: [number, number, number][] = [[0, 6.1, 4.15], [6.1, 11.7, 4], [11.7, 16.3, 3.85], [16.3, 19.3, 3.78], [19.3, 24.9, 3.65]];
  const half = (a: number) => a * Math.tan(Math.PI / 8);
  b.frame = tower;
  for (const [y0, y1, a] of stages.slice(0, 4)) oct(a, y0, y1, wall);
  oct(4.45, 0, 0.7, white);
  oct(2.7, 19.3, 24.4, dark);
  oct(3.66, 24.05, 24.9, wall);
  // Cornices, from the foot up: height, wall face, and [from, height, out] of every step. The two under the belfry
  // are tall, with a sloping top.
  const low = [[-0.68, 0.13, 0.1], [0, 0.15, 0.16], [0.15, 0.16, 0.3], [0.31, 0.2, 0.48]];
  const tall = [[-0.42, 0.14, 0.1], [0, 0.22, 0.14], [0.22, 0.2, 0.3], [0.42, 0.24, 0.48], [0.66, 0.24, 0.3], [0.9, 0.24, 0.16]];
  const topmost = [[-0.62, 0.15, 0.12], [-0.05, 0.16, 0.12], [0.11, 0.2, 0.26], [0.31, 0.16, 0.42], [0.47, 0.22, 0.6]];
  const bands: [number, number, number[][]][] = [[5.6, 4.15, low], [11.2, 4, low], [15.6, 3.85, tall], [18.25, 3.78, tall], [24.3, 3.65, topmost]];
  for (const [y, a, steps] of bands) for (const [k, h, out] of steps) oct(a + out, y + k, y + k + h, white);
  for (let i = 0; i < 8; i++) {
    // Pilasters fold round every corner, and the cornices step out over them.
    b.frame = corner(i);
    const c = Math.cos(Math.PI / 8);
    for (const [y0, y1, a] of stages) b.box(wall, [1.15, y1 - y0, 0.55], [0, (y0 + y1) / 2, a / c - 0.2]);
    for (const [y, a, steps] of bands) for (const [k, h, out] of steps) b.box(white, [1.2 + out * 0.9, h, 0.6], [0, y + k + h / 2, a / c + out - 0.16]);
    // Posts of the railing, with squat caps.
    b.box(wall, [0.62, 0.95, 0.5], [0, 25.45, 4.12]);
    b.box(white, [0.76, 0.12, 0.64], [0, 25.98, 4.12]);
    b.add(new THREE.SphereGeometry(0.33, 14, 8), white, [0, 26.06, 4.12], [0, 0, 0], [1, 0.62, 0.86]);
    b.frame = face(i);
    const bell: P[] = [[-half(3.65), 19.3], [half(3.65), 19.3], [half(3.65), 24.9], [-half(3.65), 24.9]];
    solid(bell, [arch(0, 19.75, 1.2, 22.45)], 0.55, wall, 3.1);
    balusters(-0.6, 0.6, 19.75, 3.5, 0.98);
    balusters(-1.35, 1.35, 24.98, 3.78, 0.88);
    for (const [y, spring, a] of [[0.7, 3, 4.15], [6.6, 8.9, 4], [12.2, 14, 3.85]]) {
      surround(0, y, 1.35, spring, 0.2, 0.12, a);
      b.box(white, [0.34, 0.2, 0.2], [-0.78, spring, a + 0.1]);
      b.box(white, [0.34, 0.2, 0.2], [0.78, spring, a + 0.1]);
    }
  }
  b.frame = tower;
  // On the roof an eight-sided drum, a low silver mound, and the statue with her ring of light.
  oct(2.75, 24.9, 26.1, white, 2.65);
  b.add(lathe([[1.68, 0], [1.7, 0.12], [1.64, 0.34], [1.46, 0.6], [1.14, 0.8], [0.7, 0.9], [0, 0.94]], 48), silver, [0, 26.1, 0]);
  figure(tx, 26.95, tz, 6);
  b.add(new THREE.TorusGeometry(0.98, 0.02, 8, 64), silver, [0, 32.5, -0.12], [-0.12, 0, 0]);
  b.box(silver, [0.02, 0.72, 0.02], [0, 33.1, -0.18], [-0.12, 0, 0]);
  b.frame = null;
  // The low wall that ties the tower to the façade.
  solid([[9.9, 0], [11.2, 0], [11.2, 12.4], [10.7, 12.9], [9.9, 13.6]], [], 0.8, wall, -1.2);
  b.add(new THREE.TorusGeometry(0.34, 0.09, 8, 20), white, [10.55, 8.9, -0.38]);
  b.add(new THREE.CircleGeometry(0.33, 20), dark, [10.55, 8.9, -0.38]);

  /* ---- convent ---- */
  b.frame = new THREE.Matrix4().makeTranslation(0, 0, -0.7);
  const hood = (x: number, y: number, w: number) => {
    const s = new THREE.Shape([new THREE.Vector2(0, 0.62), new THREE.Vector2(1.05, 0.12), new THREE.Vector2(1.05, 0), new THREE.Vector2(0, 0.46)]);
    b.add(new THREE.ExtrudeGeometry(s, { depth: w, bevelEnabled: false }), tiles, [x + w / 2, y, 0], [0, -Math.PI / 2, 0]);
    b.box(white, [w + 0.06, 0.16, 0.06], [x, y - 0.02, 1.05]);
    b.box(white, [w, 0.07, 1], [x, y - 0.06, 0.52]);
    for (const e of [-1, 1]) b.box(white, [0.12, 0.55, 0.5], [x + e * (w / 2 - 0.35), y - 0.32, 0.25]);
  };
  const conventBay = (x0: number, x1: number, wx: number) => {
    const mid = (x0 + x1) / 2;
    solid([[x0, 4.2], [x1, 4.2], [x1, 13.4], [x0, 13.4]], [], 0.6, wall, -0.6);
    solid([[x0, 0], [x1, 0], [x1, 4.2], [x0, 4.2]], [arch(wx, 0.6, 4.1, 1.7, 1.75)], 0.6, stone, -0.6);
    b.box(iron, [4.2, 3, 0.1], [wx, 2, -0.65]);
    for (let i = 0; i < 10; i++) b.box(dark, [0.04, 2.8, 0.06], [wx - 1.8 + i * 0.4, 2, -0.55]);
    b.box(white, [x1 - x0, 0.42, 0.22], [mid, 4.3, 0.1]);
    b.box(white, [x1 - x0, 0.14, 0.32], [mid, 4.56, 0.14]);
    b.box(white, [x1 - x0, 0.14, 0.12], [mid, 8.5, 0.05]);
    b.box(white, [x1 - x0, 0.16, 0.2], [mid, 12.6, 0.09]);
    for (const y of [5.55, 9.6]) {
      b.box(white, [3.5, 0.14, 0.2], [wx, y - 0.1, 0.1]);
      glass(wx, y, 3.2, 1.95, 0.02, 0.5);
      hood(wx, y + 2.35, 4.6);
    }
    balusters(wx - 2.4, wx + 2.4, 13.4, -0.2, 0.85);
    for (const e of [-1, 1]) b.box(wall, [Math.abs((e < 0 ? wx - 2.4 - x0 : x1 - wx - 2.4)), 0.85, 0.4], [e < 0 ? (x0 + wx - 2.4) / 2 : (x1 + wx + 2.4) / 2, 13.82, -0.2]);
  };
  conventBay(-17.4, -9.95, -14.4);
  conventBay(-32.6, -25.2, -28.4);
  conventBay(-40, -32.6, -36.3);
  // The gabled entrance between two tall columns.
  const ex = -21.3;
  const crown = [[3.9, 13.4], [3.3, 13.4], [3.05, 13.55], [2.95, 14.1], [2.75, 14.35]] as P[];
  solid(
    [[ex - 3.9, 0], [ex + 3.9, 0], ...crown.map(([x, y]): P => [ex + x, y]), [ex, 15.6], ...crown.map(([x, y]): P => [ex - x, y]).reverse()],
    [arch(ex, 0, 5, 1.6, 2.1), arch(ex, 9.5, 1.65, 11.2), arch(ex - 1.95, 9.5, 0.72, 11, 0.36), arch(ex + 1.95, 9.5, 0.72, 11, 0.36), arch(ex, 4.8, 1.7, 7.4, 0.02)],
    0.7,
    wall,
    -0.6,
  );
  b.box(dark, [6.6, 13, 0.2], [ex, 6.5, -1.5]);
  glass(ex, 9.5, 1.65, 2.55, -0.3, 0.4);
  for (const s of [-1, 1]) {
    glass(ex + s * 1.95, 9.5, 0.72, 1.9, -0.3, 0.36);
    b.box(white, [1.1, 0.12, 0.2], [ex + s * 1.95, 9.42, 0.15]);
    b.box(white, [0.2, 3.1, 0.16], [ex + s * 0.94, 7.95, 0.15]);
    ribbon([[ex + s * 3, 14.3], [ex, 15.62]], 0.24, 0.6, -0.4);
    // Columns on high pedestals, carrying their own piers and urns.
    b.box(wall, [1.5, 4.2, 0.7], [ex + s * 3.9, 2.1, 0.3]);
    b.box(white, [1.7, 0.3, 0.95], [ex + s * 3.9, 4.3, 0.35]);
    b.box(white, [1.25, 1.5, 0.9], [ex + s * 3.9, 5.2, 0.4]);
    b.box(white, [1.42, 0.12, 1.04], [ex + s * 3.9, 5.98, 0.42]);
    column(ex + s * 3.9, 6.04, 11.9, 0.38, 0.4);
    b.box(white, [1, 0.5, 0.86], [ex + s * 3.9, 12.15, 0.38]);
    b.box(white, [1.2, 0.12, 1], [ex + s * 3.9, 12.45, 0.4]);
    b.box(white, [1.02, 1.5, 0.9], [ex + s * 3.9, 13.25, 0.38]);
    b.box(white, [1.3, 0.16, 1.15], [ex + s * 3.9, 14.05, 0.4]);
    urn(ex + s * 3.9, 14.1, 0.4, 0.62);
    // Garlands beside the shield.
    const line = new THREE.CatmullRomCurve3([[0.85, 13.25], [1.35, 12.75], [2, 12.5], [2.7, 12.62]].map(([x, y]) => new THREE.Vector3(ex + s * x, y, 0.16)));
    b.add(new THREE.TubeGeometry(line, 16, 0.055, 6), white);
  }
  surround(ex, 9.4, 1.65, 11.2, 0.24, 0.12, 0.1);
  shield(ex, 13.35, 0.95, 0.1);
  hood(ex, 7.9, 3.2);
  b.box(white, [5.6, 0.3, 1.7], [ex, 4.55, 0.85]);
  b.box(white, [5.2, 0.3, 1.3], [ex, 4.28, 0.65]);
  balusters(ex - 2.7, ex + 2.7, 4.7, 1.6, 0.95);
  for (const s of [-1, 1]) {
    b.box(white, [0.34, 1.05, 0.34], [ex + s * 2.65, 5.2, 1.58]);
    b.box(white, [0.2, 0.95, 1.5], [ex + s * 2.65, 5.15, 0.8]);
  }
  b.add(lathe([[0.55, 0], [0.42, 0.2], [0.25, 0.4], [0.32, 0.62], [0.16, 0.95], [0, 1]], 12), white, [ex, 15.85, -0.1]);
  cross(ex, 16.8, -0.1, 1.05, 0.08, iron);
  // Its body and roof.
  b.box(wall, [30, 13, 15.2], [-25, 6.5, -9.4]);
  // Four roof slopes behind the parapet.
  b.add(new THREE.CylinderGeometry(0.34, 1, 1.9, 4, 1).rotateY(Math.PI / 4), roof, [-25, 13.95, -8.8], [0, 0, 0], [20.6, 1, 10.9]);
  b.frame = null;

  /* ---- plaza ---- */
  const paving = mat({ map: plazaTexture() }, 4.2);
  b.box(paving, [84, 0.08, 52], [-4, 0, 25]);
  b.box(shade, [21.5, 0.16, 3], [0, 0.06, 1.5]);
  b.box(shade, [20, 0.16, 2.4], [0, 0.18, 1.1]);
  /* ---- planting ---- */
  const rnd = seeded(1580);
  const leaves = mat({ map: leafTexture(["#4d7440", "#5c874b", "#6d9858", "#3f6536"], 14), alphaTest: 0.45, side: THREE.DoubleSide });
  const bark = mat({ color: 0x6b6053 });
  const card = new THREE.PlaneGeometry(1.5, 1.5);
  const canopy = (x: number, y: number, z: number, rx: number, ry: number, n: number) => {
    for (let i = 0; i < n; i++) {
      const v = new THREE.Vector3(rnd() - 0.5, rnd() - 0.36, rnd() - 0.5).normalize().multiplyScalar(0.62 + rnd() * 0.38);
      b.add(card, leaves, [x + v.x * rx, y + v.y * ry, z + v.z * rx], [-1.1 + rnd() * 0.9, rnd() * 6.3, rnd() * 3]);
    }
  };
  const limb = (from: THREE.Vector3, to: THREE.Vector3, r: number) => {
    const d = to.clone().sub(from);
    const g = new THREE.CylinderGeometry(r * 0.6, r, d.length(), 8).translate(0, d.length() / 2, 0);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()));
    b.add(g, bark, [from.x, from.y, from.z]);
  };
  /** A broad shade tree: a short trunk and long limbs under a wide, low crown. */
  const tree = (x: number, z: number, h: number, spread: number) => {
    const fork = new THREE.Vector3(x, h * 0.36, z);
    limb(new THREE.Vector3(x, 0, z), fork, 0.48);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + rnd() * 0.5;
      const q = spread * (0.5 + rnd() * 0.2);
      const end = new THREE.Vector3(x + Math.cos(a) * q, h * (0.66 + rnd() * 0.12), z + Math.sin(a) * q);
      limb(fork, end, 0.24);
      canopy(end.x, end.y, end.z, spread * 0.48, h * 0.17, 130);
    }
    canopy(x, h * 0.85, z, spread * 0.6, h * 0.16, 170);
  };
  tree(30, 4, 13, 8);
  tree(36, 17, 11, 7);
  tree(-43, 9, 12.5, 7);
  for (const s of [-1, 1]) {
    for (const x of [4.6, 8.6]) {
      b.add(lathe([[0.2, 0], [0.34, 0.1], [0.42, 0.5], [0.5, 0.6], [0.36, 0.6]], 14), brick, [s * x, 0.26, 2.1]);
      canopy(s * x, 1.35, 2.1, 0.5, 0.55, 14);
    }
  }

  b.build(group);
  return group;
}
