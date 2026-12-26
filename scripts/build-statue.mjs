/*
 * Sculpts the statue of the Virgin on the cathedral's bell tower and writes public/models/cathedral-statue.bin (gzipped).
 * Made by hand from photographs of the statue: a general likeness, not a scan.
 *
 *   node scripts/build-statue.mjs                 write the model
 *   node scripts/build-statue.mjs preview out.ppm draw it from the front, the left and close to
 *
 * The figure is one distance function (negative inside), 5.4 units tall, standing on y = 0 and facing +z.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { gzipSync } from "node:zlib";

const { abs, sin, cos, atan2, min, max, hypot, exp } = Math;
const clamp = (x, a = 0, b = 1) => min(b, max(a, x));
const mix = (a, b, t) => a + (b - a) * t;
const step = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
/** Union, cut and crossing with a soft edge of width k. */
const join = (a, b, k) => { const h = max(k - abs(a - b), 0) / k; return min(a, b) - h * h * k * 0.25; };
const cut = (a, b, k) => -join(-a, b, k);
const both = (a, b, k) => -join(-a, -b, k);

const egg = (x, y, z, cx, cy, cz, rx, ry, rz) => {
  const [a, b, c] = [x - cx, y - cy, z - cz];
  const k0 = hypot(a / rx, b / ry, c / rz);
  const k1 = hypot(a / (rx * rx), b / (ry * ry), c / (rz * rz));
  return k1 < 1e-9 ? -min(rx, ry, rz) : (k0 * (k0 - 1)) / k1;
};
/** A limb from a to b whose thickness runs from r0 to r1. */
const limb = (x, y, z, [ax, ay, az], [bx, by, bz], r0, r1) => {
  const [dx, dy, dz] = [bx - ax, by - ay, bz - az];
  const t = clamp(((x - ax) * dx + (y - ay) * dy + (z - az) * dz) / (dx * dx + dy * dy + dz * dz));
  return hypot(x - ax - dx * t, y - ay - dy * t, z - az - dz * t) - mix(r0, r1, t);
};
/** A smooth line through points, kept level beyond its ends. */
const curve = (pts) => {
  const slope = pts.map((_, i) => (i === 0 || i === pts.length - 1 ? 0 : (pts[i + 1][1] - pts[i - 1][1]) / (pts[i + 1][0] - pts[i - 1][0])));
  return (at) => {
    const y = clamp(at, pts[0][0], pts.at(-1)[0]);
    let i = 0;
    while (i < pts.length - 2 && y > pts[i + 1][0]) i++;
    const h = pts[i + 1][0] - pts[i][0];
    const t = (y - pts[i][0]) / h;
    return pts[i][1] * (1 + 2 * t) * (1 - t) ** 2 + slope[i] * h * t * (1 - t) ** 2 + pts[i + 1][1] * t * t * (3 - 2 * t) + slope[i + 1] * h * t * t * (t - 1);
  };
};
/** Cloth folds: rounded ridges with narrow valleys. */
const fold = (t) => 1 - 2 * Math.sqrt(sin(t / 2) ** 2 + 0.012);

const width = curve([[0, 0.94], [0.35, 0.86], [1.4, 0.7], [2.5, 0.58], [2.95, 0.54], [3.4, 0.62], [3.75, 0.6], [4, 0.44], [4.2, 0.24], [4.4, 0.14]]);
const sway = curve([[0, -0.16], [1.2, -0.06], [2.6, 0.03], [4.3, 0]]);

function gown(x, y, z) {
  const cx = sway(y);
  const w = width(y);
  const a = atan2(z / 0.74, x - cx);
  const deep = 0.135 * step(3, 0.4, y) + 0.012;
  const f = 0.62 * fold(a * 8 + 0.9 * sin(y * 1.1) + 0.25 * y) + 0.38 * fold(a * 15 - 0.7 * y + 1.4 * sin(a * 2));
  const r = w * (1 + deep * f);
  const d = (hypot(x - cx, z / 0.74) - r) * 0.7;
  return both(both(d, -y, 0.06), y - 4.3, 0.1);
}

/** The mantle: over the shoulders and down the back, open in front. */
function mantle(x, y, z) {
  const cx = sway(y);
  const a = atan2(z / 0.8, x - cx);
  const f = 0.6 * fold(a * 7 + 0.5 * y + 1.2) + 0.4 * fold(a * 13 + 0.8 * sin(y * 1.6));
  const r = (width(y) + 0.11) * (1 + 0.05 * step(3.6, 1.6, y) * f);
  let d = (hypot(x - cx, (z + 0.03) / 0.8) - r) * 0.72;
  const open = mix(0.62, 0.3, step(2.4, 3.95, y));
  d = cut(d, max(abs(x - cx * 0.5) - open, -z + 0.02), 0.07);
  d = both(d, 0.3 + 0.12 * sin(a * 5) - y, 0.08);
  return both(d, y - 4.2, 0.1);
}

const SLEEVE = (x, y, z, s) => {
  const [sx, elbow, wrist] = s < 0 ? [-0.5, [-0.7, 2.92, 0.16], [-0.14, 3.2, 0.66]] : [0.5, [0.72, 2.95, 0.1], [0.24, 3.16, 0.6]];
  let d = limb(x, y, z, [sx * 0.86, 3.72, 0], elbow, 0.27, 0.27);
  d = join(d, limb(x, y, z, elbow, wrist, 0.25, 0.15), 0.14);
  // It ends in an open cuff.
  const reach = [wrist[0] - elbow[0], wrist[1] - elbow[1], wrist[2] - elbow[2]];
  const long = hypot(...reach);
  d = both(d, ((x - wrist[0]) * reach[0] + (y - wrist[1]) * reach[1] + (z - wrist[2]) * reach[2]) / long, 0.04);
  // The wide sleeve hangs below the forearm.
  d = join(d, egg(x, y, z, s * 0.58, 2.76, 0.28, 0.24, 0.32, 0.27), 0.2);
  const along = x * 0.75 * s + y * 0.9;
  return d + 0.034 * fold(along * 15 + z * 7 + 1.5 * sin(z * 5 + y * 3)) * step(0.1, 0.35, abs(x)) * step(3.7, 3.2, y) - 0.01;
};

function hands(x, y, z) {
  // One hand laid over the other at the breast, fingers pointing up and across.
  const palm = (x0, s, zz) => {
    const wrist = [x0 - s * 0.2, 3.13, zz - 0.08];
    const knuckle = [x0 + s * 0.05, 3.42, zz + 0.02];
    let d = limb(x, y, z, wrist, knuckle, 0.085, 0.092);
    for (let i = 0; i < 4; i++) {
      const o = (i - 1.5) * 0.052;
      const root = [knuckle[0] + o * 0.8, knuckle[1] - s * o * 0.45 + 0.02, knuckle[2] + 0.02];
      const tip = [root[0] + s * 0.15, root[1] + 0.3 - abs(i - 1.4) * 0.03, root[2] - 0.05];
      d = join(d, limb(x, y, z, root, tip, 0.036, 0.026), 0.022);
    }
    return join(d, limb(x, y, z, [x0 - s * 0.05, 3.3, zz + 0.07], [x0 + s * 0.03, 3.5, zz + 0.1], 0.036, 0.028), 0.03);
  };
  return min(palm(0.1, -1, 0.6), palm(-0.02, 1, 0.72));
}

/** The end of the mantle, gathered across the front to her left hip and falling from there. */
function drape(x, y, z) {
  let d = limb(x, y, z, [-0.28, 2.62, 0.4], [0.3, 2.2, 0.5], 0.1, 0.17);
  d = join(d, limb(x, y, z, [0.3, 2.2, 0.5], [0.66, 1.62, 0.36], 0.17, 0.15), 0.12);
  d = join(d, egg(x, y, z, 0.7, 1.42, 0.32, 0.17, 0.2, 0.16), 0.1);
  d += 0.022 * fold((x * 0.62 + y * 0.85) * 26 + z * 4) * step(1.2, 1.7, y);
  // The long fall from the forearm.
  let fall = limb(x, y, z, [0.74, 2.95, 0.08], [0.8, 1.55, 0.04], 0.2, 0.1);
  fall += 0.03 * fold(atan2(z - 0.05, x - 0.76) * 6 + y * 1.2);
  return min(d, fall);
}

// The head is tipped back a little and turned slightly to her left.
const [HX, HY, HZ] = [0.02, 4.8, 0.08];
const [TIP, TURN] = [0.13, 0.12];
function local(x, y, z) {
  const [a, b, c] = [x - HX, y - HY, z - HZ];
  const u = a * cos(TURN) - c * sin(TURN);
  const w = a * sin(TURN) + c * cos(TURN);
  return [u, b * cos(TIP) - w * sin(TIP), b * sin(TIP) + w * cos(TIP)];
}
function face(x, y, z) {
  const m = abs(x);
  let d = egg(x, y, z, 0, 0.04, 0, 0.245, 0.31, 0.27);
  d = join(d, egg(x, y, z, 0, -0.14, 0.07, 0.175, 0.19, 0.19), 0.12);
  d = join(d, egg(m, y, z, 0.11, -0.07, 0.19, 0.075, 0.07, 0.06), 0.08); // cheeks
  d = join(d, egg(x, y, z, 0, -0.27, 0.19, 0.06, 0.05, 0.055), 0.07); // chin
  d = cut(d, egg(m, y, z, 0.098, 0.035, 0.31, 0.075, 0.048, 0.075), 0.04); // eye sockets
  d = join(d, egg(m, y, z, 0.098, 0.028, 0.226, 0.05, 0.03, 0.04), 0.01); // eyelids
  d = join(d, limb(m, y, z, [0.045, 0.088, 0.262], [0.16, 0.085, 0.205], 0.014, 0.01), 0.03); // brows
  d = join(d, limb(x, y, z, [0, 0.07, 0.262], [0, -0.055, 0.318], 0.02, 0.03), 0.03); // nose
  d = join(d, egg(m, y, z, 0.026, -0.062, 0.288, 0.02, 0.018, 0.024), 0.015);
  d = join(d, egg(m, y, z, 0.022, -0.133, 0.262, 0.045, 0.014, 0.022), 0.014); // lips
  d = join(d, egg(x, y, z, 0, -0.163, 0.26, 0.045, 0.017, 0.024), 0.014);
  return cut(d, egg(x, y, z, 0, -0.147, 0.29, 0.06, 0.004, 0.02), 0.01);
}
function hair(x, y, z) {
  const m = abs(x);
  let d = egg(x, y, z, 0, 0.07, -0.05, 0.305, 0.335, 0.315);
  d += 0.03 * exp(-((x / 0.022) ** 2)) * step(0.1, 0.2, y);
  let lock = limb(m, y, z, [0.235, 0.1, 0.1], [0.27, -0.22, 0.05], 0.085, 0.105);
  lock = join(lock, limb(m, y, z, [0.27, -0.22, 0.05], [0.3, -0.5, 0.1], 0.105, 0.115), 0.06);
  lock = join(lock, limb(m, y, z, [0.3, -0.5, 0.1], [0.24, -0.8, 0.27], 0.115, 0.04), 0.06);
  d = join(d, lock, 0.06);
  d = join(d, egg(x, y, z, 0, -0.4, -0.17, 0.33, 0.52, 0.2), 0.1);
  // Strands fall from the parting, down and round to the shoulders.
  const wave = mix(atan2(z + 0.04, m) * 11, z * 30, step(0.12, 0.32, y)) + 1.7 * sin(y * 11);
  d += 0.016 * fold(wave) + 0.007 * fold(wave * 2.3 + 1);
  // Parted in the middle and drawn back from the face.
  return cut(d, egg(x, y, z, 0, -0.1, 0.33, 0.215, 0.36, 0.33), 0.03);
}

export function figure(wide, y, z) {
  // She is slender: everything below the neck is drawn in a little.
  const slim = mix(0.87, 1, step(3.7, 4.4, y));
  const x = wide / slim;
  let d = gown(x, y, z);
  if (y < 4) {
    d = join(d, egg(x, y, z, -0.22, 1.45, 0.3, 0.2, 0.5, 0.2), 0.25); // the bent knee
    // A cord at the waist.
    d += 0.022 * exp(-(((y - 2.72 - 0.05 * sin(x * 3)) / 0.03) ** 2)) * step(0, 0.2, z);
  }
  if (y > 3.5) {
    // The square neckline.
    const edge = max(abs(x) - 0.25, abs(y - 3.98) - 0.24);
    d += 0.03 * exp(-((edge / 0.022) ** 2)) * step(0.2, 0.35, z);
    d = join(d, limb(x, y, z, [0, 3.95, 0], [0.01, 4.6, 0.06], 0.2, 0.15), 0.12);
  }
  d = min(d, mantle(x, y, z));
  if (y > 2 && y < 4.4) {
    d = join(d, SLEEVE(x, y, z, -1), 0.05 + 0.2 * step(3.2, 3.6, y));
    d = join(d, SLEEVE(x, y, z, 1), 0.05 + 0.2 * step(3.2, 3.6, y));
    d = join(d, hands(x, y, z), 0.015);
  }
  if (y > 0.9 && y < 3.4) d = join(d, drape(x, y, z), 0.035);
  if (y > 3.6) {
    const h = local(x, y, z);
    d = join(d, face(...h), 0.03);
    d = min(d, hair(...h));
  }
  return d * slim;
}

const normal = (x, y, z, e = 0.006) => {
  const n = [figure(x + e, y, z) - figure(x - e, y, z), figure(x, y + e, z) - figure(x, y - e, z), figure(x, y, z + e) - figure(x, y, z - e)];
  const l = hypot(...n) || 1;
  return n.map((v) => v / l);
};
/** How open a spot is to the sky: folds and hollows come out darker. */
const open = (x, y, z, n) => {
  let o = 0;
  for (const [h, w] of [[0.03, 5], [0.08, 2.6], [0.17, 1.2], [0.35, 0.45]]) o += w * max(0, h - figure(x + n[0] * h, y + n[1] * h, z + n[2] * h));
  return clamp(1 - o * 0.95, 0.12, 1);
};

/** Surface nets: one point in every cell the surface passes through. */
function mesh(y0, y1, cell, out) {
  const lo = [-1.35, y0, -1.05];
  const n = [Math.ceil(2.6 / cell), Math.ceil((y1 - y0) / cell), Math.ceil(2.05 / cell)];
  const at = (i, j, k) => i + (n[0] + 1) * (j + (n[1] + 1) * k);
  const v = new Float32Array((n[0] + 1) * (n[1] + 1) * (n[2] + 1));
  for (let k = 0; k <= n[2]; k++) for (let j = 0; j <= n[1]; j++) for (let i = 0; i <= n[0]; i++) v[at(i, j, k)] = figure(lo[0] + i * cell, lo[1] + j * cell, lo[2] + k * cell);
  const id = new Int32Array(v.length).fill(-1);
  for (let k = 0; k < n[2]; k++) for (let j = 0; j < n[1]; j++) for (let i = 0; i < n[0]; i++) {
    const c = [];
    for (let q = 0; q < 8; q++) c.push(v[at(i + (q & 1), j + ((q >> 1) & 1), k + (q >> 2))]);
    if (c.every((d) => d < 0) || c.every((d) => d >= 0)) continue;
    const p = [0, 0, 0];
    let count = 0;
    for (let q = 0; q < 8; q++) for (const bit of [1, 2, 4]) {
      if (q & bit || c[q] < 0 === c[q | bit] < 0) continue;
      const t = c[q] / (c[q] - c[q | bit]);
      p[0] += (q & 1) + (bit === 1 ? t : 0);
      p[1] += ((q >> 1) & 1) + (bit === 2 ? t : 0);
      p[2] += (q >> 2) + (bit === 4 ? t : 0);
      count++;
    }
    let [x, y, z] = [lo[0] + (i + p[0] / count) * cell, lo[1] + (j + p[1] / count) * cell, lo[2] + (k + p[2] / count) * cell];
    const g = normal(x, y, z);
    const d = clamp(figure(x, y, z), -cell / 2, cell / 2);
    [x, y, z] = [x - g[0] * d, y - g[1] * d, z - g[2] * d];
    // Averaged over the size of a cell, so narrow valleys do not come out ragged.
    const m = normal(x, y, z, cell * 0.55);
    id[at(i, j, k)] = out.points.length;
    out.points.push([x, y, z, ...m, open(x, y, z, m)]);
  }
  const quad = (a, b, c, d, flip) => {
    if (min(a, b, c, d) < 0) return;
    out.faces.push(...(flip ? [a, c, b, a, d, c] : [a, b, c, a, c, d]));
  };
  for (let k = 1; k < n[2]; k++) for (let j = 1; j < n[1]; j++) for (let i = 1; i < n[0]; i++) {
    const s = v[at(i, j, k)] < 0;
    if (s !== v[at(i + 1, j, k)] < 0) quad(id[at(i, j - 1, k - 1)], id[at(i, j, k - 1)], id[at(i, j, k)], id[at(i, j - 1, k)], !s);
    if (s !== v[at(i, j + 1, k)] < 0) quad(id[at(i - 1, j, k - 1)], id[at(i - 1, j, k)], id[at(i, j, k)], id[at(i, j, k - 1)], !s);
    if (s !== v[at(i, j, k + 1)] < 0) quad(id[at(i - 1, j - 1, k)], id[at(i, j - 1, k)], id[at(i, j, k)], id[at(i - 1, j, k)], !s);
  }
}

function preview(file) {
  const [W, H] = [260, 620];
  const views = [[0, 0, 2.75, 6], [-0.95, 0, 2.75, 6], [0.8, 0, 2.75, 6], [0, 0, 4.2, 2.6]];
  const img = Buffer.alloc(W * views.length * H * 3, 215);
  views.forEach(([turn, , mid, tall], q) => {
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
      const u = ((i - W / 2) / H) * tall;
      const y = mid + (0.5 - j / H) * tall;
      let t = 0;
      let p;
      for (let s = 0; s < 70 && t < 4; s++) {
        const w = 2 - t;
        p = [u * cos(turn) + w * sin(turn), y, -u * sin(turn) + w * cos(turn)];
        const d = figure(...p);
        if (d < 0.003) break;
        t += d * 0.75;
      }
      if (t >= 4 || p[1] < 0 || figure(...p) > 0.02) continue;
      const n = normal(...p);
      const ao = open(...p, n);
      const light = 0.42 * (0.6 + 0.4 * n[1]) * ao + 0.72 * max(0, n[0] * 0.5 + n[1] * 0.55 + n[2] * 0.67) * mix(0.55, 1, ao);
      img.fill(clamp(light) ** 0.7 * 255, (j * W * views.length + q * W + i) * 3, (j * W * views.length + q * W + i) * 3 + 3);
    }
  });
  writeFileSync(file, Buffer.concat([Buffer.from(`P6 ${W * views.length} ${H} 255\n`), img]));
}

if (process.argv[2] === "preview") preview(process.argv[3]);
else {
  const out = { points: [], faces: [] };
  // The hands and then the head are cut finer than the robe; the parts overlap by a hair.
  mesh(-0.1, 3.02, 0.052, out);
  mesh(2.98, 4.32, 0.036, out);
  mesh(4.29, 5.6, 0.021, out);
  const count = out.points.length;
  if (count > 65535) throw new Error(`Too many points: ${count}`);
  // Header, then per point: position in 1/5000 of a unit, openness; normal. Then the triangles.
  const buf = Buffer.alloc(8 + count * 12 + out.faces.length * 2);
  buf.writeUInt32LE(count, 0);
  buf.writeUInt32LE(out.faces.length, 4);
  out.points.forEach((p, i) => {
    for (let a = 0; a < 3; a++) {
      buf.writeInt16LE(Math.round(p[a] * 5000), 8 + i * 8 + a * 2);
      buf.writeInt8(Math.round(p[a + 3] * 127), 8 + count * 8 + i * 4 + a);
    }
    buf.writeInt16LE(Math.round(p[6] * 32767), 8 + i * 8 + 6);
  });
  out.faces.forEach((f, i) => buf.writeUInt16LE(f, 8 + count * 12 + i * 2));
  mkdirSync("public/models", { recursive: true });
  const packed = gzipSync(buf, { level: 9 });
  writeFileSync("public/models/cathedral-statue.bin", packed);
  console.log(`${count} points, ${out.faces.length / 3} triangles, ${Math.round(packed.length / 1024)} KB`);
}
