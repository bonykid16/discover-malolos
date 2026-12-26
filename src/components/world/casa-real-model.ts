import * as THREE from "three";
import { CAPIZ, canvas, capizTexture, leafTexture, roofTexture, seeded, speckle, texture } from "./barasoain-textures";
import { Builder } from "./builder";
import { flagMaterial, flyFlag } from "./flags";
import type { BuiltPlace } from "./place-models";

/*
 * Casa Real Shrine, after photographs of its street side, its garden side and part of its rear (the one on its page is
 * by Judgefloro, CC0). Walls no photograph shows are left plain. Sizes are judged by eye, not surveyed.
 *
 * Metres. The street corner of the house is at 0,0: the street side runs along -x and the garden side along -z.
 */
const L = 18; // street side
const D = 26; // garden side
const FLOOR = 3.9;
const EAVE = 7.7;

const FRONT = new THREE.Matrix4();
const GARDEN = new THREE.Matrix4().makeRotationY(Math.PI / 2);
const FAR = new THREE.Matrix4().makeTranslation(-L, 0, -D).multiply(new THREE.Matrix4().makeRotationY(-Math.PI / 2));

/** Pebble-dash: grey-brown grit pressed into the plaster. */
function gritTexture() {
  const { el, g } = canvas(512, 512);
  const rnd = seeded(21);
  g.fillStyle = "#918f8b";
  g.fillRect(0, 0, 512, 512);
  speckle(g, 512, 512, 16000, rnd, 0.3);
  for (let i = 0; i < 26; i++) {
    const [x, y, r] = [rnd() * 512, rnd() * 512, 50 + rnd() * 90];
    const stain = g.createRadialGradient(x, y, 0, x, y, r);
    stain.addColorStop(0, `rgba(${rnd() > 0.5 ? "62,60,58" : "188,186,182"},.1)`);
    stain.addColorStop(1, "rgba(120,118,114,0)");
    g.fillStyle = stain;
    g.fillRect(0, 0, 512, 512);
  }
  return texture(el);
}

/** One bushy frond of a foxtail palm, stem to the left. */
function frondTexture() {
  const { el, g } = canvas(768, 256);
  const rnd = seeded(5);
  g.lineCap = "round";
  const greens = ["#3f6b34", "#4f7f3d", "#5f9148", "#36602f", "#78a557"];
  for (let i = 0; i < 520; i++) {
    const t = rnd();
    const x = 20 + t * 690;
    const reach = 116 * Math.sin(Math.PI * Math.min(1, 0.14 + t * 0.86)) ** 0.6 * (0.55 + rnd() * 0.45);
    const side = rnd() > 0.5 ? 1 : -1;
    g.strokeStyle = greens[Math.floor(rnd() * greens.length)];
    g.lineWidth = 1.6 + rnd() * 2;
    g.beginPath();
    g.moveTo(x, 128);
    g.quadraticCurveTo(x + 26, 128 + side * reach * 0.5, x + 34 + rnd() * 34, 128 + side * reach);
    g.stroke();
  }
  g.strokeStyle = "#8fae62";
  g.lineWidth = 6;
  g.beginPath();
  g.moveTo(0, 128);
  g.lineTo(720, 128);
  g.stroke();
  return texture(el, { repeat: false });
}

/** The museum's name over the porch, without its emblem. */
function signTexture() {
  const { el, g } = canvas(2048, 256);
  g.fillStyle = "#f6f3ec";
  g.fillRect(0, 0, 2048, 256);
  g.fillStyle = "#4a3b33";
  g.textAlign = "center";
  g.font = "700 82px Arial, sans-serif";
  g.fillText("MUSEO NG KASAYSAYANG PAMPULITIKA NG PILIPINAS", 1024, 118, 1960);
  g.font = "700 58px Arial, sans-serif";
  g.fillText("Museum of Philippine Political History", 1024, 208);
  return texture(el, { repeat: false });
}

export function buildCasaReal(): BuiltPlace {
  const group = new THREE.Group();
  const b = new Builder();
  const mat = (o: THREE.MeshStandardMaterialParameters, tile?: number) => Object.assign(new THREE.MeshStandardMaterial({ roughness: 0.9, ...o }), { userData: { tile } });
  const grit = mat({ map: gritTexture() }, 2.2);
  const grit2 = mat({ map: grit.map, color: 0xd3d2d0 }, 2.2);
  const white = mat({ color: 0xf6f5f1 });
  const shade = mat({ color: 0xdcdad4 });
  const awning = mat({ color: 0xfaf8f3, side: THREE.DoubleSide, roughness: 0.7 });
  const dark = mat({ color: 0x2b2c2c, roughness: 0.35 });
  const shell = mat({ map: capizTexture(), color: 0xe9ecea, roughness: 0.4 }, CAPIZ.tile);
  const iron = mat({ color: 0x24272a, roughness: 0.6, metalness: 0.3 });
  const wood = mat({ color: 0x46302a });
  const bark = mat({ color: 0x6f6558 });
  const roof = mat({ map: roofTexture(), color: 0xc98a86, roughness: 0.8, side: THREE.DoubleSide }, 3);
  const asphalt = mat({ color: 0xa7a49e });
  const slate = mat({ color: 0x5c6063 });
  const paving = mat({ color: 0xd8d0c0 });
  const lawn = mat({ color: 0x8fa562 });
  const lamp = mat({ color: 0xfff3d6, emissive: 0xffe2a6, emissiveIntensity: 0.4 });

  /* ---- parts, each drawn on a wall: x runs along it, z stands out from it ---- */
  const baluster = new THREE.LatheGeometry(
    [[0.07, 0], [0.07, 0.07], [0.04, 0.1], [0.045, 0.16], [0.095, 0.27], [0.085, 0.36], [0.038, 0.52], [0.06, 0.57], [0.07, 0.62]].map(([x, y]) => new THREE.Vector2(x, y)),
    9,
  );
  /** A white parapet of turned balusters between `from` and `to`, with square posts at `posts`. */
  const parapet = (from: number, to: number, z: number, posts: number[]) => {
    const [mid, len] = [(from + to) / 2, Math.abs(to - from)];
    b.box(white, [len, 0.2, 0.26], [mid, FLOOR + 0.1, z]);
    b.box(white, [len, 0.12, 0.3], [mid, FLOOR + 0.88, z]);
    const n = Math.round(len / 0.27);
    for (let i = 0; i < n; i++) {
      const x = Math.min(from, to) + ((i + 0.5) * len) / n;
      if (posts.every((p) => Math.abs(p - x) > 0.3)) b.add(baluster, white, [x, FLOOR + 0.2, z]);
    }
    for (const p of posts) {
      b.box(white, [0.46, 1.02, 0.46], [p, FLOOR + 0.51, z]);
      b.box(white, [0.58, 0.1, 0.58], [p, FLOOR + 1.06, z]);
    }
  };
  /** A grilled window. Upstairs (`capiz`) two sliding sashes of shell panes close it. */
  const window_ = (x: number, y: number, w: number, h: number, z = 0, capiz = false) => {
    b.box(white, [w + 0.24, h + 0.24, 0.08], [x, y + h / 2, z + 0.03]);
    b.box(dark, [w, h, 0.08], [x, y + h / 2, z + 0.05]);
    if (capiz) {
      for (const s of [-1, 1]) {
        const [sash, cx, front] = [w / 2 + 0.03, x + (s * (w / 2 - 0.03)) / 2, z + 0.1 + (s > 0 ? 0.02 : 0)];
        b.box(shell, [sash, h, 0.02], [cx, y + h / 2, front]);
        for (const e of [-1, 1]) {
          b.box(white, [0.06, h, 0.035], [cx + e * (sash / 2 - 0.03), y + h / 2, front]);
          b.box(white, [sash, 0.06, 0.035], [cx, y + h / 2 + e * (h / 2 - 0.03), front]);
        }
      }
    }
    // Bars stand wider apart over shell, or its small panes could not be made out.
    const n = Math.round(w / (capiz ? 0.29 : 0.13));
    for (let i = 0; i <= n; i++) b.box(iron, [0.022, h, 0.022], [x - w / 2 + (i * w) / n, y + h / 2, z + 0.17]);
    for (const f of capiz ? [0.04, 0.5, 0.96] : [0.04, 0.35, 0.7, 0.96]) b.box(iron, [w, 0.03, 0.03], [x, y + h * f, z + 0.17]);
    b.box(white, [w + 0.4, 0.1, 0.24], [x, y - 0.14, z + 0.1]);
  };
  /** An upper window on the street: its foot is closed by a little balustrade. */
  const balconette = (x: number) => {
    window_(x, FLOOR + 0.9, 1.75, 1.6, 0, true);
    b.box(dark, [1.85, 0.9, 0.06], [x, FLOOR + 0.5, 0.05]);
    b.box(white, [1.95, 0.1, 0.3], [x, FLOOR + 0.92, 0.16]);
    for (let i = 0; i < 7; i++) b.add(baluster, white, [x - 0.78 + i * 0.26, FLOOR + 0.1, 0.18], [0, 0, 0], [1, 1.2, 1]);
  };
  const hood = new THREE.Shape();
  hood.moveTo(0, 0);
  hood.lineTo(0, 0.78);
  hood.bezierCurveTo(0.45, 0.78, 0.86, 0.5, 0.92, 0);
  hood.lineTo(0.88, 0);
  hood.bezierCurveTo(0.82, 0.44, 0.45, 0.72, 0.03, 0.72);
  hood.lineTo(0.03, 0);
  const hoodSide = new THREE.Shape();
  hoodSide.moveTo(0, 0);
  hoodSide.lineTo(0, 0.78);
  hoodSide.bezierCurveTo(0.45, 0.78, 0.86, 0.5, 0.92, 0);
  const scallop = new THREE.CircleGeometry(0.075, 8, Math.PI, Math.PI);
  /** A white canvas hood with a scalloped edge. */
  const hoodOver = (x: number, y: number, w: number, z = 0) => {
    b.add(new THREE.ExtrudeGeometry(hood, { depth: w, bevelEnabled: false, curveSegments: 10 }), awning, [x + w / 2, y, z], [0, -Math.PI / 2, 0]);
    for (const s of [-1, 1]) {
      b.add(new THREE.ShapeGeometry(hoodSide, 10), awning, [x + (s * w) / 2, y, z], [0, -Math.PI / 2, 0]);
      for (let i = 0; i < 6; i++) b.add(scallop, awning, [x + (s * w) / 2, y, z + 0.08 + i * 0.15], [0, Math.PI / 2, 0]);
    }
    const n = Math.round(w / 0.15);
    for (let i = 0; i < n; i++) b.add(scallop, awning, [x - w / 2 + ((i + 0.5) * w) / n, y, z + 0.91]);
  };
  const crest = new THREE.Shape();
  crest.moveTo(-0.95, 0);
  crest.lineTo(-0.95, 0.34);
  crest.quadraticCurveTo(-0.8, 0.5, -0.72, 0.28);
  crest.quadraticCurveTo(-0.55, 0.22, -0.42, 0.42);
  crest.quadraticCurveTo(-0.28, 0.62, -0.13, 0.5);
  crest.lineTo(-0.1, 0.72);
  crest.lineTo(0, 0.92);
  crest.lineTo(0.1, 0.72);
  crest.lineTo(0.13, 0.5);
  crest.quadraticCurveTo(0.28, 0.62, 0.42, 0.42);
  crest.quadraticCurveTo(0.55, 0.22, 0.72, 0.28);
  crest.quadraticCurveTo(0.8, 0.5, 0.95, 0.34);
  crest.lineTo(0.95, 0);
  /** The balcony doors: brown shutters in a white frame under a carved crest. */
  const balconyDoor = (x: number) => {
    const h = 2.15;
    b.box(wood, [1.34, h, 0.1], [x, FLOOR + h / 2, 0.05]);
    for (const s of [-1, 1]) {
      b.box(white, [0.24, h + 0.05, 0.2], [x + s * 0.78, FLOOR + h / 2, 0.08]);
      for (const y of [0.55, 1.5]) b.box(dark, [0.48, 0.72, 0.03], [x + s * 0.33, FLOOR + y, 0.1]);
    }
    b.box(white, [2, 0.14, 0.3], [x, FLOOR + h + 0.07, 0.12]);
    b.add(new THREE.ExtrudeGeometry(crest, { depth: 0.1, bevelEnabled: true, bevelSize: 0.025, bevelThickness: 0.025, bevelSegments: 2 }), white, [x, FLOOR + h + 0.13, 0.05]);
  };
  const pilaster = (x: number, pipe = 0) => {
    b.box(grit2, [0.85, EAVE, 0.16], [x, EAVE / 2, 0.06]);
    if (pipe) b.add(new THREE.CylinderGeometry(0.075, 0.075, EAVE - 0.1, 10), white, [x + pipe, EAVE / 2, 0.14]);
  };
  /** The band under a balcony: cornice, sunk panels and a lower moulding. */
  const band = (from: number, to: number, z: number, panels: number) => {
    const [mid, len] = [(from + to) / 2, Math.abs(to - from)];
    b.box(white, [len, 0.86, 0.3], [mid, FLOOR - 0.5, z - 0.15]);
    b.box(white, [len + 0.16, 0.1, 0.5], [mid, FLOOR - 0.03, z - 0.14]);
    b.box(white, [len + 0.08, 0.08, 0.42], [mid, FLOOR - 0.13, z - 0.14]);
    b.box(white, [len + 0.06, 0.09, 0.4], [mid, FLOOR - 0.9, z - 0.14]);
    for (let i = 0; i < panels; i++) {
      const w = len / panels;
      const x = Math.min(from, to) + (i + 0.5) * w;
      b.box(shade, [w - 0.3, 0.44, 0.02], [x, FLOOR - 0.52, z + 0.002]);
      b.box(white, [w - 0.38, 0.36, 0.03], [x, FLOOR - 0.52, z + 0.004]);
    }
  };
  const column = (x: number, z: number) => {
    b.box(white, [0.5, 3, 0.5], [x, 1.5, z]);
    b.box(white, [0.62, 0.34, 0.62], [x, 0.17, z]);
    b.box(white, [0.62, 0.1, 0.62], [x, 2.36, z]);
    b.box(white, [0.7, 0.12, 0.7], [x, 2.94, z]);
  };
  const bracketShape = new THREE.Shape();
  bracketShape.moveTo(0, 0);
  bracketShape.lineTo(0, -0.62);
  bracketShape.quadraticCurveTo(0.12, -0.3, 0.55, -0.16);
  bracketShape.lineTo(0.55, 0);
  const bracket = (x: number, z: number, s: 1 | -1) =>
    b.add(new THREE.ExtrudeGeometry(bracketShape, { depth: 0.3, bevelEnabled: false, curveSegments: 8 }), white, [x + s * 0.25, 3, z + (s > 0 ? -0.15 : 0.15)], [0, s > 0 ? 0 : Math.PI, 0]);
  const lantern = (x: number, y: number, z: number) => {
    b.box(iron, [0.05, 0.05, 0.3], [x, y + 0.28, z + 0.12]);
    b.add(new THREE.CylinderGeometry(0.12, 0.07, 0.28, 6), lamp, [x, y, z + 0.27]);
    b.add(new THREE.ConeGeometry(0.17, 0.14, 6), iron, [x, y + 0.2, z + 0.27]);
    b.add(new THREE.ConeGeometry(0.07, 0.1, 6), iron, [x, y - 0.18, z + 0.27], [Math.PI, 0, 0]);
  };

  /* ---- the house ---- */
  b.box(grit, [L, EAVE, D], [-L / 2, EAVE / 2, -D / 2]);
  b.box(shade, [L + 0.2, 0.3, D + 0.2], [-L / 2, 0.15, -D / 2]);

  // Street side: three bays, the middle one behind the porch.
  b.frame = FRONT;
  const middle = -9;
  pilaster(-0.44, -0.55);
  pilaster(-5.6, 0.55);
  pilaster(-12.4, 0.55);
  pilaster(-L + 0.44);
  for (const x of [-3.05, -L + 3.05]) {
    balconette(x);
    hoodOver(x, FLOOR + 2.45, 2.8);
    window_(x, 1, 1.9, 1.6);
    hoodOver(x, 2.5, 3.1);
    b.box(white, [4.3, 0.14, 0.24], [x, FLOOR, 0.1]);
  }
  balconyDoor(middle);
  // Porch.
  const [px, pz] = [3.55, 2.6];
  b.box(white, [px * 2, 0.16, pz], [middle, FLOOR - 0.08, pz / 2]);
  b.box(shade, [px * 2 + 0.3, 0.16, pz + 0.3], [middle, 0.08, pz / 2]);
  band(middle - px, middle + px, pz, 0);
  for (const s of [-1, 1] as const) {
    column(middle + s * (px - 0.3), pz - 0.3);
    bracket(middle + s * (px - 0.3), pz - 0.3, -s as 1 | -1);
    lantern(middle + s * (px - 0.3), 2.15, pz - 0.06);
    b.box(white, [0.3, 0.86, pz], [middle + s * (px - 0.15), FLOOR - 0.5, pz / 2]);
    b.box(white, [0.5, 0.1, pz + 0.1], [middle + s * (px - 0.14), FLOOR - 0.03, pz / 2]);
  }
  b.box(dark, [2.3, 2.55, 0.1], [middle, 1.43, 0.04]);
  for (let i = 0; i <= 14; i++) b.box(iron, [0.025, 2.1, 0.025], [middle - 1.1 + i * 0.157, 1.2, 0.14]);
  for (const s of [-1, 1]) {
    b.box(white, [0.42, 2.8, 0.24], [middle + s * 1.36, 1.5, 0.1]);
    window_(middle + s * 2.45, 1, 0.95, 1.6);
  }
  b.box(white, [3.3, 0.24, 0.3], [middle, 2.84, 0.12]);
  parapet(middle - px, middle + px, pz - 0.18, [middle - px + 0.23, middle + px - 0.23]);
  // The parapet's two short returns to the wall.
  for (const s of [-1, 1]) {
    b.frame = new THREE.Matrix4().makeTranslation(middle + s * (px - 0.2), 0, 0).multiply(GARDEN);
    parapet(-pz + 0.4, 0, 0, []);
  }

  /** The long terrace: open under its first bay, rooms behind the rest, a slatted canopy above. */
  const terrace = (deep: number, at: (u: number) => number, detailed: boolean) => {
    const [a, z] = [0.9, 17.6];
    const x = (u: number) => at(u);
    const span = (from: number, to: number, y: number, h: number, out: number, thick: number, m = white) =>
      b.box(m, [Math.abs(x(to) - x(from)), h, thick], [(x(from) + x(to)) / 2, y, out]);
    span(a, z, FLOOR - 0.08, 0.16, deep / 2, deep);
    span(a, z, 0.08, 0.16, deep / 2 + 0.1, deep + 0.2, shade);
    band(x(a), x(z), deep, 9);
    for (const u of [a, z]) {
      b.box(white, [0.3, 0.86, deep], [x(u) + (x(1) - x(0)) * (u === a ? 0.15 : -0.15), FLOOR - 0.5, deep / 2]);
      b.box(white, [0.5, 0.1, deep + 0.1], [x(u) + (x(1) - x(0)) * (u === a ? 0.1 : -0.1), FLOOR - 0.03, deep / 2]);
    }
    // Rooms under the terrace.
    const inner = 7;
    span(inner, z, 1.5, 3, deep / 2, deep - 0.04);
    column(x(a + 0.32), deep - 0.3);
    bracket(x(inner), deep - 0.28, x(1) > x(0) ? -1 : 1);
    const posts = [a + 0.23, 6.6, 12.1, z - 0.23];
    parapet(x(a), x(z), deep - 0.18, posts.map(x));
    // The parapet turns back to the wall at both ends.
    const wall = b.frame!;
    for (const u of [a + 0.2, z - 0.2]) {
      b.frame = wall.clone().multiply(new THREE.Matrix4().makeTranslation(x(u), 0, 0)).multiply(GARDEN);
      parapet(-deep + 0.4, 0, 0, []);
    }
    b.frame = wall;
    // Canopy: posts, beams and white slats that run out past the edge and lift a little.
    const top = 6.95;
    for (const u of posts) {
      b.box(white, [0.13, top - FLOOR - 1, 0.13], [x(u), (top + FLOOR + 1) / 2, deep - 0.18]);
      b.box(white, [0.11, top - FLOOR, 0.11], [x(u), (top + FLOOR) / 2, 0.42]);
    }
    for (const out of [0.42, deep - 0.18]) span(a - 0.3, z + 0.3, top, 0.2, out, 0.12);
    const n = 46;
    for (let i = 0; i <= n; i++) {
      const u = a - 0.4 + (i * (z - a + 0.8)) / n;
      b.box(awning, [0.27, 0.035, deep - 0.1], [x(u), top + 0.2, deep / 2 + 0.05], [0, 0, 0.42]);
      b.box(awning, [0.27, 0.035, 1.05], [x(u), top + 0.29, deep + 0.5], [-0.17, 0, 0.42]);
    }
    for (const u of [a - 0.35, z + 0.35]) b.box(white, [0.08, 0.22, deep + 0.3], [x(u), top + 0.08, deep / 2 + 0.1]);
    if (!detailed) return;
    // Upper wall behind the terrace.
    window_(x(3.7), FLOOR + 0.85, 1.7, 1.65, 0, true);
    hoodOver(x(3.7), FLOOR + 2.15, 2.4);
    balconyDoor(x(7.6));
    window_(x(11.4), FLOOR + 0.85, 1.7, 1.65, 0, true);
    hoodOver(x(11.4), FLOOR + 2.15, 2.4);
    window_(x(15.6), FLOOR + 0.85, 1.7, 1.65, 0, true);
    hoodOver(x(15.6), FLOOR + 2.15, 2.4);
    // Under it.
    window_(x(3.6), 0.95, 1.9, 1.75);
    for (const u of [10.3, 14.9]) {
      window_(x(u), 0.95, 1.45, 1.6, deep - 0.02);
      hoodOver(x(u), 2.28, 3.3, deep - 0.02);
    }
    lantern(x(inner + 0.55), 2.35, deep);
    lantern(x(12.6), 2.35, deep);
  };
  b.frame = GARDEN;
  for (const u of [0.44, 5.6, 9.6, 13.5, 18.2, D - 0.44]) pilaster(u, u === 0.44 ? 0.6 : u > 18 ? -0.6 : 0);
  terrace(3.7, (u) => u, true);
  // Behind the terrace: a plain stretch of wall and a white lean-to with a pierced strip.
  b.box(white, [7, 0.14, 0.2], [21.6, FLOOR, 0.08]);
  window_(21.4, FLOOR + 1.35, 2.3, 1, 0, true);
  hoodOver(21.4, FLOOR + 2.4, 2.9);
  b.box(white, [4.6, 2.75, 2.7], [20.3, 1.38, 1.35]);
  b.box(shade, [5, 0.07, 3.3], [20.3, 3.02, 1.5], [0.17, 0, 0]);
  b.box(dark, [2.9, 0.5, 0.04], [20, 1.95, 2.7]);
  for (let i = 0; i < 18; i++) for (const s of [-1, 1]) b.box(shade, [0.035, 0.6, 0.04], [18.7 + i * 0.155, 1.95, 2.72], [0, 0, s * 0.62]);
  b.box(wood, [0.8, 2, 0.04], [22.1, 1.05, 2.7]);
  b.frame = FAR;
  for (const u of [0.44, D - 0.44]) pilaster(u);
  terrace(3.4, (u) => D - u, false);
  b.frame = null;

  /* ---- eaves and roof ---- */
  const c = [-L / 2, -D / 2] as const;
  const eave = (over: number, y: number, h: number) => b.box(white, [L + over * 2, h, D + over * 2], [c[0], y, c[1]]);
  eave(1.55, EAVE + 0.06, 0.12);
  eave(1.62, EAVE + 0.22, 0.24);
  eave(1.74, EAVE + 0.4, 0.14);
  eave(1.84, EAVE + 0.55, 0.18);
  {
    const [hx, hz, y0, y1] = [L / 2 + 1.75, D / 2 + 1.75, EAVE + 0.63, EAVE + 2.5];
    const r = hz - hx + 0.6; // half the ridge
    const [A, B, C, E] = [[-hx, y0, hz], [hx, y0, hz], [hx, y0, -hz], [-hx, y0, -hz]];
    const [P, Q] = [[0, y1, r], [0, y1, -r]];
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute([A, B, P, B, C, Q, B, Q, P, C, E, Q, E, A, P, E, P, Q].flat(), 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute(new Array(36).fill(0), 2));
    g.computeVertexNormals();
    b.add(g, roof, [c[0], 0, c[1]]);
  }

  /* ---- fence: low wall, square posts and iron railings ---- */
  const post = (x: number, z: number, tall = 2.3) => {
    b.box(white, [0.52, tall, 0.52], [x, tall / 2, z]);
    b.box(white, [0.64, 0.12, 0.64], [x, 0.8, z]);
    b.box(white, [0.7, 0.1, 0.7], [x, tall, z]);
    b.add(new THREE.ConeGeometry(0.46, 0.22, 4), white, [x, tall + 0.16, z], [0, Math.PI / 4, 0]);
  };
  const spike = new THREE.ConeGeometry(0.035, 0.13, 4);
  const railing = (x0: number, z0: number, x1: number, z1: number, gate = false) => {
    const len = Math.hypot(x1 - x0, z1 - z0);
    b.frame = new THREE.Matrix4().makeTranslation(x0, 0, z0).multiply(new THREE.Matrix4().makeRotationY(-Math.atan2(z1 - z0, x1 - x0)));
    const foot = gate ? 0.12 : 0.72;
    if (!gate) b.box(white, [len, 0.72, 0.3], [len / 2, 0.36, 0]);
    const n = Math.round(len / 0.17);
    for (let i = 1; i < n; i++) {
      const x = (i * len) / n;
      // Gates rise to a point in the middle.
      const top = gate ? 2.05 + 0.3 * Math.sin((Math.PI * x) / len) : 2;
      b.box(iron, [0.024, top - foot, 0.024], [x, (top + foot) / 2, 0]);
      b.add(spike, iron, [x, top + 0.05, 0]);
    }
    for (const y of gate ? [0.18, 1.05, 1.95] : [0.82, 1.2, 1.88]) b.box(iron, [len, 0.035, 0.035], [len / 2, y, 0]);
    for (let i = 0; i < n; i += 2) b.add(new THREE.TorusGeometry(0.055, 0.011, 4, 10), iron, [((i + 0.5) * len) / n, gate ? 1.12 : 1.27, 0]);
    if (gate) {
      b.box(iron, [0.06, 2.3, 0.05], [len / 2, 1.2, 0]);
      for (const s of [-1, 1]) for (const [f, r] of [[0.12, 0.17], [0.24, 0.13], [0.34, 0.1]]) b.add(new THREE.TorusGeometry(r, 0.016, 5, 18, Math.PI * 1.6), iron, [len / 2 + s * f * len, 2.42 + 0.1 * (1 - f), 0], [0, s > 0 ? 0 : Math.PI, 0.4]);
    }
    b.frame = null;
  };
  const street = 5.6;
  const line = [-25.4, -22, -18.5, -14.8, -11.1, -6.9, -3.4, 0.2];
  line.forEach((x) => post(x, street));
  for (let i = 0; i + 1 < line.length; i++) railing(line[i], street, line[i + 1], street, i === 4);
  // Round the corner, then the garden gate.
  const bend: [number, number][] = [[0.2, street], [3.6, street - 0.3], [6.6, street - 1.7]];
  railing(...bend[0], ...bend[1]);
  post(...bend[1]);
  railing(...bend[1], ...bend[2]);
  post(...bend[2], 2.55);
  const gateEnd: [number, number] = [9.4, 0.2];
  railing(...bend[2], ...gateEnd, true);
  post(...gateEnd, 2.55);

  /* ---- ground ---- */
  b.box(paving, [46, 0.06, 36], [-7, 0.02, -12.5]);
  b.box(shade, [64, 0.14, 2.4], [-8, 0.02, street + 1.4]);
  b.box(white, [64, 0.17, 0.18], [-8, 0.02, street + 2.6]);
  b.box(asphalt, [64, 0.04, 9], [-8, 0, street + 7.1]);
  for (let i = 0; i < 9; i++) b.box(white, [4.2, 0.05, 0.42], [middle, 0.005, street + 3.4 + i * 0.86]);
  for (const [x, z, w, d] of [[-16.6, 4, 9, 1.9], [-2.4, 4, 6.4, 1.9], [12, -13, 7, 14]] as const) b.box(lawn, [w, 0.12, d], [x, 0.05, z]);
  b.box(slate, [4, 0.3, 4], [12.6, 0.12, -9]);
  for (const z of [-9.4, -13.6]) {
    b.box(white, [0.5, 0.1, 1.7], [5.1, 0.5, z]);
    for (const s of [-1, 1]) b.box(white, [0.4, 0.46, 0.16], [5.1, 0.24, z + s * 0.6]);
  }

  /* ---- planting ---- */
  const rnd = seeded(1899);
  const leaves = mat({ map: leafTexture(["#4f7a3c", "#5f8d47", "#719d55", "#426a34"], 6), alphaTest: 0.45, side: THREE.DoubleSide });
  /**
   * A light breeze through the planting, slow and never quite repeating. Crowns move more the higher they are;
   * palm fronds (`stem`) stay fixed where they leave the trunk and move most at the tip. `reach` is in metres.
   */
  const time = { value: 0 };
  const sway = (m: THREE.Material, reach: number, stem = false) => {
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, { uTime: time, uReach: { value: reach }, uStem: { value: stem ? 1 : 0 } });
      s.vertexShader =
        "uniform float uTime, uReach, uStem;\n" +
        s.vertexShader.replace(
          "#include <project_vertex>",
          `vec3 at = transformed;
           float bend = uReach * mix(smoothstep(0.0, 4.5, at.y), uv.x * uv.x, uStem);
           float gust = 0.7 + 0.3 * sin(uTime * 0.31 + at.x * 0.12);
           transformed.x += bend * gust * (sin(uTime * 0.9 + at.x * 0.6 + at.z * 0.5) + 0.4 * sin(uTime * 1.7 + at.y * 1.3 + at.z));
           transformed.z += bend * gust * 0.6 * sin(uTime * 0.75 + at.x * 0.5 + 1.3);
           transformed.y += bend * gust * 0.45 * sin(uTime * 1.15 + at.x * 0.9 + at.z * 0.7);
           #include <project_vertex>`,
        );
    };
  };
  sway(leaves, 0.06);
  const card = new THREE.PlaneGeometry(0.55, 0.55);
  const shrub = (x: number, z: number, r: number) => {
    for (let i = 0; i < 90 * r; i++) {
      const a = rnd() * Math.PI * 2;
      const up = rnd();
      const q = Math.sqrt(1 - up * up) * r * (0.75 + rnd() * 0.3);
      b.add(card, leaves, [x + Math.cos(a) * q, 0.15 + up * r * 1.05, z + Math.sin(a) * q], [-up * 1.2 + rnd() * 0.4, Math.PI / 2 - a, rnd() * 3]);
    }
  };
  for (const [x, z, r] of [[-20.4, 4.2, 0.75], [-18.4, 4, 0.85], [-16.6, 4.2, 0.8], [-14.8, 4, 0.8], [-13, 4.2, 0.7], [-5.6, 4.1, 0.75], [-4, 4.2, 0.65], [-2.2, 4, 0.8], [-0.4, 4.1, 0.7], [2, 3.8, 0.75], [4.6, 3, 0.7], [6.6, -7, 1], [6.6, -12.4, 0.7], [9.4, -7.4, 0.8]] as const)
    shrub(x, z, r);
  // The small tree by the lean-to.
  b.add(new THREE.CylinderGeometry(0.1, 0.17, 3, 9), bark, [7.2, 1.5, -20.4], [0, 0, 0.06]);
  b.add(new THREE.CylinderGeometry(1.1, 1.15, 0.4, 24), shade, [7.2, 0.2, -20.4]);
  for (const [x, y, z, r] of [[7.1, 3.6, -20.4, 1.3], [6.4, 4.3, -21.2, 1], [8, 4.4, -19.8, 1.1], [7.2, 5.1, -20.6, 1]]) {
    for (let i = 0; i < 95; i++) {
      const v = new THREE.Vector3(rnd() - 0.5, rnd() - 0.42, rnd() - 0.5).normalize().multiplyScalar(r * (0.5 + rnd() * 0.5));
      b.add(card, leaves, [x + v.x, y + v.y, z + v.z], [rnd() * 3, rnd() * 3, rnd() * 3]);
    }
  }

  const frondMat = mat({ map: frondTexture(), alphaTest: 0.4, side: THREE.DoubleSide, roughness: 0.75 });
  sway(frondMat, 0.13, true);
  const trunk = mat({ color: 0xa9a08e });
  const shaft = mat({ color: 0x7d9a58 });
  const palm = (x: number, z: number, h: number, turn: number) => {
    b.add(new THREE.CylinderGeometry(0.1, 0.17, h, 10), trunk, [x, h / 2, z]);
    for (let y = 0.3; y < h; y += 0.24) b.add(new THREE.TorusGeometry(0.145 - (y / h) * 0.045, 0.012, 4, 10), shade, [x, y, z], [Math.PI / 2, 0, 0]);
    b.add(new THREE.CylinderGeometry(0.07, 0.12, 0.7, 10), shaft, [x, h + 0.33, z]);
    for (let i = 0; i < 13; i++) {
      const len = 2.3 + rnd() * 0.5;
      const rise = i % 3 === 0 ? 1.7 : 1 + rnd() * 0.4;
      for (const roll of [0, Math.PI / 2]) {
        const g = new THREE.PlaneGeometry(len, 0.86, 9, 1).rotateX(roll).translate(len / 2, 0, 0);
        const p = g.attributes.position;
        for (let k = 0; k < p.count; k++) {
          const s = p.getX(k) / len;
          p.setXY(k, p.getX(k) * (1 - 0.36 * s), p.getY(k) + len * (rise * 0.7 * s - 1.12 * s * s));
        }
        g.computeVertexNormals();
        b.add(g, frondMat, [x, h + 0.6, z], [0, turn + i * 2.4 + rnd() * 0.3, 0]);
      }
    }
  };
  palm(-1.2, 3.7, 4.7, 0.2);
  palm(2.4, 3, 4.1, 1.1);
  palm(4.9, 1.8, 3.4, 2.3);
  palm(-20.6, 3.7, 4.4, 0.7);
  palm(-23.4, 3, 3.6, 1.9);

  b.build(group);

  /* ---- the sign over the porch, and the flag on its balcony ---- */
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(6.2, 0.62), new THREE.MeshStandardMaterial({ map: signTexture(), roughness: 0.9 }));
  sign.position.set(middle, FLOOR - 0.52, pz + 0.012);
  // The same cloth as the flags beside Barasoain Church, in one wind for both.
  const cloth = flagMaterial();
  const small = window.innerWidth < 768;
  const gold = new THREE.MeshStandardMaterial({ color: 0xd9a944, roughness: 0.3, metalness: 0.6 });
  const WIND = 0.74;
  /** A flag on a pole of height `h` standing at x, y, z. Blue stripe up. */
  const fly = (x: number, y: number, z: number, h: number, seed: number, delay: number) => {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.055, h, 12), white);
    pole.position.set(x, y + h / 2, z);
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.09, 16, 12), gold);
    ball.position.set(x, y + h + 0.05, z);
    for (const m of [pole, ball]) {
      m.castShadow = true;
      m.receiveShadow = true;
      group.add(m);
    }
    const flag = flyFlag(cloth, { h: 1, small, seed, delay });
    flag.mesh.position.set(x + Math.cos(WIND) * 0.05, y + h - 0.1, z - Math.sin(WIND) * 0.05);
    flag.mesh.rotation.y = WIND;
    group.add(flag.mesh);
    return flag;
  };
  const flags = [fly(middle, FLOOR - 0.25, pz + 0.16, 6.9, 1.3, 0), fly(12.6, 0.27, -9, 8.4, 4.5, 1.6)];
  sign.receiveShadow = true;
  group.add(sign);
  return {
    group,
    move(dt) {
      time.value += dt;
      for (const f of flags) f.move(dt);
    },
  };
}
