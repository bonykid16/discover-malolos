import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import * as tex from "./barasoain-textures";

/*
 * A simplified model of Barasoain Church and its plaza. Proportions were read off the site's own
 * photographs (barasoain-church.jpg, barasoain-plaza.jpg, barasoain-interior.jpg); it is an
 * illustration, not a measured survey. The facade's front face is z = 0 and the nave runs to -z.
 */

type V3 = [number, number, number];

const DOOR = { w: 3.2, spring: 3.2 };

/** Collects geometry per material, then merges it so the whole building is a few draw calls. */
class Builder {
  private parts = new Map<THREE.Material, THREE.BufferGeometry[]>();

  add(geo: THREE.BufferGeometry, mat: THREE.Material, pos: V3 = [0, 0, 0], rot: V3 = [0, 0, 0], scale: V3 = [1, 1, 1]) {
    const g = geo.index ? geo.toNonIndexed() : geo.clone();
    g.applyMatrix4(
      new THREE.Matrix4().compose(new THREE.Vector3(...pos), new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)), new THREE.Vector3(...scale)),
    );
    for (const name of Object.keys(g.attributes)) if (!["position", "normal", "uv"].includes(name)) g.deleteAttribute(name);
    if (!this.parts.has(mat)) this.parts.set(mat, []);
    this.parts.get(mat)!.push(g);
  }

  box(mat: THREE.Material, size: V3, pos: V3, rot?: V3) {
    this.add(new THREE.BoxGeometry(...size), mat, pos, rot);
  }

  /** `userData.tile` on a material is the size in metres of one texture repeat, mapped by world position. */
  build(parent: THREE.Object3D) {
    for (const [mat, list] of this.parts) {
      const g = mergeGeometries(list)!;
      const tile = mat.userData.tile as number | undefined;
      if (tile) {
        const p = g.attributes.position;
        const n = g.attributes.normal;
        const uv = g.attributes.uv;
        for (let i = 0; i < p.count; i++) {
          const ax = Math.abs(n.getX(i));
          const ay = Math.abs(n.getY(i));
          const az = Math.abs(n.getZ(i));
          if (ay > 0.75) uv.setXY(i, p.getX(i) / tile, p.getZ(i) / tile);
          else if (ax > az) uv.setXY(i, p.getZ(i) / tile, p.getY(i) / tile);
          else uv.setXY(i, p.getX(i) / tile, p.getY(i) / tile);
        }
      }
      const mesh = new THREE.Mesh(g, mat);
      mesh.castShadow = !mat.userData.noCast;
      mesh.receiveShadow = true;
      parent.add(mesh);
      list.forEach((x) => x.dispose());
    }
  }
}

function archPath<T extends THREE.Path>(path: T, cx: number, y0: number, w: number, spring: number): T {
  const r = w / 2;
  path.moveTo(cx - r, y0);
  path.lineTo(cx - r, spring);
  path.absarc(cx, spring, r, Math.PI, 0, true);
  path.lineTo(cx + r, y0);
  path.lineTo(cx - r, y0);
  return path;
}

const extrude = (s: THREE.Shape, depth: number, curveSegments = 24) => new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments });

/** Half ring standing on its two ends, for the mouldings around arches. */
function archRing(rIn: number, rOut: number, depth: number, legs = 0) {
  const s = new THREE.Shape();
  s.moveTo(-rOut, -legs);
  s.lineTo(-rOut, 0);
  s.absarc(0, 0, rOut, Math.PI, 0, true);
  s.lineTo(rOut, -legs);
  s.lineTo(rIn, -legs);
  s.lineTo(rIn, 0);
  s.absarc(0, 0, rIn, 0, Math.PI, false);
  s.lineTo(-rIn, -legs);
  return extrude(s, depth);
}

/** A plate with softened edges and its back at z = 0. The picture on its face covers `area` (x, y, width, height). */
function slab(s: THREE.Shape, depth: number, bevel: number, [x, y, w, h]: [number, number, number, number]) {
  const g = new THREE.ExtrudeGeometry(s, { depth: depth - bevel, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 2, curveSegments: 24 });
  const [p, uv] = [g.attributes.position, g.attributes.uv];
  for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) - x) / w, (p.getY(i) - y) / h);
  return g;
}

function ring(rIn: number, rOut: number, depth: number) {
  const s = new THREE.Shape();
  s.absarc(0, 0, rOut, 0, Math.PI * 2, false);
  const h = new THREE.Path();
  h.absarc(0, 0, rIn, 0, Math.PI * 2, true);
  s.holes.push(h);
  return extrude(s, depth, 40);
}

const finial = () =>
  new THREE.LatheGeometry(
    [[0.001, 0], [0.42, 0], [0.42, 0.25], [0.26, 0.35], [0.4, 0.62], [0.24, 0.82], [0.34, 1.02], [0.18, 1.2], [0.22, 1.36], [0.001, 1.6]].map(([x, y]) => new THREE.Vector2(x, y)),
    12,
  );

/** A strip hanging down from a line of points, for rain streaks under a ledge. */
function streaks(top: [number, number][], drop: number) {
  const pos: number[] = [];
  const uv: number[] = [];
  let u = 0;
  for (let i = 0; i < top.length - 1; i++) {
    const [[ax, ay], [bx, by]] = [top[i], top[i + 1]];
    const v = u + (bx - ax) / 7;
    pos.push(ax, ay - drop, 0, bx, by - drop, 0, bx, by, 0, ax, ay - drop, 0, bx, by, 0, ax, ay, 0);
    uv.push(u, 0, v, 0, v, 1, u, 0, v, 1, u, 1);
    u = v;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.computeVertexNormals();
  return g;
}

export type Church = {
  group: THREE.Group;
  /** The two leaves of the main door; rotate y to open. */
  doors: [THREE.Group, THREE.Group];
  bells: THREE.Group[];
  /** Invisible target around the belfry for the pointer. */
  bellTarget: THREE.Mesh;
};

export function buildChurch(): Church {
  const group = new THREE.Group();
  const b = new Builder();

  /* ---- materials ---- */
  const stoneT = tex.stoneTexture();
  const brickT = tex.brickTexture();
  const std = (p: THREE.MeshStandardMaterialParameters, user: Record<string, unknown> = {}) => {
    const m = new THREE.MeshStandardMaterial({ roughness: 0.95, ...p });
    m.userData = user;
    return m;
  };
  const stone = std({ map: stoneT.map, bumpMap: stoneT.bump, bumpScale: 2.2 }, { tile: 8 });
  const trim = std({ map: stoneT.map, color: 0xefebe2, bumpMap: stoneT.bump, bumpScale: 0.8 }, { tile: 11 });
  const coping = std({ map: stoneT.map, color: 0x827e75, bumpMap: stoneT.bump, bumpScale: 1.5 }, { tile: 6 });
  const brick = std({ map: brickT.map, bumpMap: brickT.bump, bumpScale: 1.4 }, { tile: 5 });
  const recess = std({ color: 0x9a917f });
  const dark = std({ color: 0x3a342c });
  const metal = std({ color: 0xf4f1ea, roughness: 0.5 });
  const shell = { emissive: 0xfff1d0, emissiveIntensity: 0.04, roughness: 0.45 };
  const capiz = std({ map: tex.capizTexture(), ...shell }, { tile: tex.CAPIZ.tile });
  const frame = std({ color: 0xf4f0e6, roughness: 0.6 });
  const stain = std({ map: tex.streakTexture(), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }, { noCast: true });
  const roofGrey = std({ color: 0xa9a59b });
  const roofRed = std({ map: tex.roofTexture(), side: THREE.DoubleSide }, { tile: 5 });
  const plaster = std({ color: 0xf6f0e2 });
  const white = std({ color: 0xfbf8f1, roughness: 0.8 });
  const pillar = std({ map: tex.pillarTexture(), roughness: 0.7 });
  const gold = std({ color: 0xe3b75c, roughness: 0.4, metalness: 0.35, emissive: 0x9a6b22, emissiveIntensity: 0.22 });
  const wood = std({ color: 0x7a3526, roughness: 0.45 });
  const tile = std({ map: tex.tileTexture(), roughness: 0.35 }, { tile: 2 });
  const glow = std({ color: 0xffffff, emissive: 0xffe2a4, emissiveIntensity: 1.6 }, { noCast: true });

  /* ---- facade ---- */
  const HALF = 10.5;
  const curve = new THREE.QuadraticBezierCurve(new THREE.Vector2(HALF, 11.3), new THREE.Vector2(6.6, 11.3), new THREE.Vector2(4.7, 13.9));
  const right = curve.getPoints(18);
  const facade = new THREE.Shape();
  facade.moveTo(-HALF, 0);
  facade.lineTo(HALF, 0);
  right.forEach((p) => facade.lineTo(p.x, p.y));
  facade.lineTo(3.5, 14.4);
  facade.absellipse(0, 14.4, 3.5, 3.1, 0, Math.PI, false, 0);
  [...right].reverse().forEach((p) => facade.lineTo(-p.x, p.y));
  facade.lineTo(-HALF, 0);

  facade.holes.push(archPath(new THREE.Path(), 0, 0.02, DOOR.w, DOOR.spring));
  for (const s of [-1, 1]) {
    facade.holes.push(archPath(new THREE.Path(), s * 6.7, 0.02, 2, 2.6));
    const win = new THREE.Path();
    win.moveTo(s * 6.7 - 0.8, 5.35);
    win.absarc(s * 6.7, 5.35, 0.8, Math.PI, 0, true);
    win.lineTo(s * 6.7 - 0.8, 5.35);
    facade.holes.push(win);
  }
  const rose = new THREE.Path();
  rose.absarc(0, 8.6, 1.05, 0, Math.PI * 2, true);
  facade.holes.push(rose);
  facade.holes.push(archPath(new THREE.Path(), 0, 10.95, 0.95, 12.2));
  b.add(extrude(facade, 1.2), stone, [0, 0, -1.2]);

  // Coping that follows the swept gable.
  for (const s of [1, -1]) {
    const band = new THREE.Shape();
    const pts = right.map((p) => new THREE.Vector2(p.x * s, p.y));
    band.moveTo(pts[0].x + s * 0.3, pts[0].y);
    pts.forEach((p) => band.lineTo(p.x, p.y));
    [...pts].reverse().forEach((p) => band.lineTo(p.x, p.y + 0.42));
    band.lineTo(pts[0].x + s * 0.3, pts[0].y + 0.42);
    b.add(extrude(band, 1.75), coping, [0, 0, -1.35]);
  }
  b.add(streaks([...right].reverse().map((p) => [p.x, p.y]), 2.1), stain, [0, 0, 0.02]);
  b.add(streaks([...right].map((p) => [-p.x, p.y]), 2.1), stain, [0, 0, 0.02]);
  b.add(streaks([[-3.1, 0], [3.1, 0]], 1.1), stain, [0, 13.82, 0.02]);
  // Curved pediment, its cornice and the shoulders under it.
  const ped = new THREE.Shape();
  ped.absellipse(0, 0, 3.95, 3.55, 0, Math.PI, false, 0);
  ped.lineTo(-3.5, 0);
  ped.absellipse(0, 0, 3.5, 3.1, Math.PI, 0, true, 0);
  b.add(extrude(ped, 1.7), coping, [0, 14.4, -1.35]);
  b.box(coping, [10.6, 0.34, 1.9], [0, 14.25, -0.55]);
  b.box(trim, [9.9, 0.3, 1.7], [0, 13.95, -0.55]);
  for (const s of [-1, 1]) {
    b.box(coping, [1.35, 0.5, 1.5], [s * 4.45, 14.65, -0.55]);
    b.add(finial(), coping, [s * 4.45, 14.9, -0.55]);
    b.add(finial(), coping, [s * 10.1, 11.7, -0.55]);
    // Cornice between the storeys, broken by the round window.
    b.box(coping, [8.8, 0.26, 0.85], [s * 6.3, 7.95, 0.12]);
    b.box(trim, [8.7, 0.34, 0.6], [s * 6.3, 7.66, 0.08]);
    // Plinth course.
    b.box(trim, [1.7, 1.3, 0.4], [s * 3.55, 0.65, 0.2]);
    b.box(trim, [1.7, 1.3, 0.4], [s * 9.7, 0.65, 0.2]);
    // Fluted pilasters: lower pair, upper pair, outer pair.
    for (const [x, y0, y1, w] of [[3.55, 1.3, 7.4, 1.3], [3.75, 8.3, 13.7, 1.25], [9.7, 1.3, 7.4, 1.1]] as const) {
      const h = y1 - y0;
      b.box(trim, [w, h, 0.26], [s * x, y0 + h / 2, 0.12]);
      for (let k = 0; k < 5; k++) b.box(trim, [0.1, h * 0.62, 0.12], [s * x + (k - 2) * w * 0.18, y0 + h * 0.44, 0.3]);
      b.box(trim, [w + 0.35, 0.22, 0.6], [s * x, y1 - 0.12, 0.14]);
      b.box(trim, [w + 0.2, 0.18, 0.5], [s * x, y1 - 0.62, 0.14]);
    }
    // Side doors: moulded arch, columns, door leaf.
    b.add(archRing(1, 1.3, 0.2), trim, [s * 6.7, 2.6, 0]);
    b.add(archRing(1.3, 1.62, 0.36), trim, [s * 6.7, 2.6, 0]);
    for (const k of [-1, 1]) {
      b.add(new THREE.CylinderGeometry(0.17, 0.19, 2.5, 12), trim, [s * 6.7 + k * 1.3, 1.25, 0.18]);
      b.box(trim, [0.72, 0.22, 0.5], [s * 6.7 + k * 1.32, 2.55, 0.2]);
    }
    b.add(archRing(0.8, 1.02, 0.18), trim, [s * 6.7, 5.35, 0]);
    b.add(archRing(1.02, 1.22, 0.3), trim, [s * 6.7, 5.35, 0]);
    b.box(trim, [2.5, 0.16, 0.42], [s * 6.7, 5.27, 0.15]);
    // Fan window: white capiz set back in a white frame, with raised lattice bars.
    b.box(capiz, [1.7, 0.9, 0.08], [s * 6.7, 5.75, -0.5]);
    b.add(archRing(0.68, 0.81, 0.16), frame, [s * 6.7, 5.35, -0.46]);
    b.box(frame, [1.6, 0.13, 0.2], [s * 6.7, 5.41, -0.38]);
    b.box(frame, [0.09, 0.75, 0.12], [s * 6.7, 5.7, -0.4]);
    for (let y = 5.55; y < 5.98; y += tex.CAPIZ.pane) b.box(frame, [2 * Math.sqrt(0.7 ** 2 - (y - 5.35) ** 2), 0.03, 0.05], [s * 6.7, y, -0.44]);
    for (let x = -0.6; x <= 0.61; x += tex.CAPIZ.pane) {
      const h = Math.sqrt(Math.max(0, 0.7 ** 2 - x * x));
      b.box(frame, [0.03, h, 0.05], [s * 6.7 + x, 5.35 + h / 2, -0.44]);
    }
    // Rain streaks under the cornice and the swept gable.
    b.add(streaks([[-4.3, 0], [4.3, 0]], 1.25), stain, [s * 6.3, 7.5, 0.02]);
  }
  // Main portal.
  const P = DOOR.w / 2;
  b.add(archRing(P, P + 0.28, 0.16), trim, [0, DOOR.spring, 0]);
  b.add(archRing(P + 0.28, P + 0.58, 0.32), trim, [0, DOOR.spring, 0]);
  b.add(archRing(P + 0.58, P + 0.86, 0.5), trim, [0, DOOR.spring, 0]);
  for (const s of [-1, 1]) {
    for (const k of [0.28, 0.66]) b.add(new THREE.CylinderGeometry(0.15, 0.17, 3.05, 12), trim, [s * (P + k), 1.52, 0.24]);
    b.box(trim, [1.05, 0.26, 0.62], [s * (P + 0.46), 3.16, 0.26]);
    b.box(trim, [1.05, 0.3, 0.6], [s * (P + 0.46), 0.15, 0.26]);
  }
  // Round window: stepped rings, lattice and cross bars.
  b.add(ring(1.05, 1.32, 0.16), trim, [0, 8.6, 0]);
  b.add(ring(1.32, 1.6, 0.34), trim, [0, 8.6, 0]);
  b.add(ring(1.6, 1.85, 0.52), trim, [0, 8.6, 0]);
  b.add(new THREE.CircleGeometry(1.08, 40), capiz, [0, 8.6, -0.35]);
  b.add(ring(0.9, 1.07, 0.18), frame, [0, 8.6, -0.34]);
  b.box(frame, [0.11, 1.9, 0.12], [0, 8.6, -0.27]);
  b.box(frame, [1.9, 0.11, 0.12], [0, 8.6, -0.27]);
  for (let k = -5; k <= 5; k++) {
    const d = k * tex.CAPIZ.pane + tex.CAPIZ.pane / 2 - 0.075;
    const half = Math.sqrt(0.92 ** 2 - d * d);
    b.box(frame, [0.03, half * 2, 0.05], [d, 8.6, -0.32]);
    b.box(frame, [half * 2, 0.03, 0.05], [0, 8.6 + d, -0.32]);
  }
  // Niche and its figure, kept abstract.
  b.add(archRing(0.48, 0.78, 0.26, 1.25), trim, [0, 12.2, 0]);
  b.box(trim, [1.9, 0.18, 0.5], [0, 10.85, 0.16]);
  b.box(dark, [1.2, 2, 0.1], [0, 11.8, -0.75]);
  b.add(new THREE.LatheGeometry([[0.001, 0], [0.3, 0], [0.24, 0.55], [0.17, 0.95], [0.08, 1.03], [0.13, 1.16], [0.001, 1.3]].map(([x, y]) => new THREE.Vector2(x, y)), 12), white, [0, 11, -0.42]);
  // Cross on its wire globe.
  for (let k = 0; k < 4; k++) b.add(new THREE.TorusGeometry(0.42, 0.022, 6, 28), metal, [0, 18.3, -0.5], [0, (k * Math.PI) / 4, 0]);
  b.add(new THREE.TorusGeometry(0.42, 0.022, 6, 28), metal, [0, 18.3, -0.5], [Math.PI / 2, 0, 0]);
  b.box(metal, [0.1, 1.5, 0.1], [0, 19.45, -0.5]);
  b.box(metal, [0.9, 0.1, 0.1], [0, 19.6, -0.5]);

  /* ---- nave: outer shell ---- */
  const LEN = 44;
  const wallH = 10.6;
  for (const s of [-1, 1]) {
    b.box(stone, [0.7, wallH, LEN], [s * 10.1, wallH / 2, -1.2 - LEN / 2]);
    b.box(coping, [1, 0.3, LEN], [s * 10.15, wallH, -1.2 - LEN / 2]);
    for (let i = 0; i < 6; i++) {
      const z = -7 - i * 6.4;
      b.box(capiz, [0.1, 3, 1.7], [s * 10.48, 6.4, z]);
      b.box(trim, [0.24, 0.2, 2.3], [s * 10.5, 4.8, z]);
      b.box(trim, [0.24, 0.25, 2.3], [s * 10.5, 8, z]);
      for (const k of [-1, 0, 1]) b.box(frame, [0.16, 3, 0.09], [s * 10.5, 6.4, z + k * 0.82]);
    }
    // Roof slope.
    const run = 10.7;
    const rise = 3;
    b.box(roofGrey, [Math.hypot(run, rise), 0.22, LEN - 0.4], [(s * run) / 2, wallH + rise / 2 + 0.05, -1.3 - LEN / 2], [0, 0, -s * Math.atan2(rise, run)]);
  }
  b.box(stone, [21, wallH + 0.4, 0.7], [0, wallH / 2, -1.2 - LEN]);

  /* ---- nave: interior ---- */
  b.box(tile, [19.4, 0.08, LEN - 1], [0, 0.02, -1.2 - LEN / 2]);
  b.box(white, [19.4, 0.2, LEN - 1], [0, 9.9, -1.2 - LEN / 2]);
  const bays = 6;
  const bay = 5.8;
  const z0 = -4.6;
  for (const s of [-1, 1]) {
    b.box(plaster, [0.12, 9.8, LEN - 1], [s * 9.7, 4.9, -1.2 - LEN / 2]);
    for (let i = 0; i < 6; i++) {
      const z = -7 - i * 6.4;
      b.box(capiz, [0.1, 3, 1.7], [s * 9.62, 6.4, z]);
      for (const k of [-1, 0, 1]) b.box(frame, [0.18, 3.1, 0.09], [s * 9.6, 6.4, z + k * 0.85]);
      for (const y of [4.88, 6.9, 7.92]) b.box(frame, [0.18, 0.09, 1.8], [s * 9.6, y, z]);
    }
    // Arcade wall with one arch per bay.
    const wall = new THREE.Shape();
    const total = bays * bay;
    wall.moveTo(0, 4.9);
    for (let i = 0; i < bays; i++) {
      wall.lineTo(i * bay + 0.5, 4.9);
      wall.absarc(i * bay + bay / 2, 4.9, bay / 2 - 0.5, Math.PI, 0, true);
    }
    wall.lineTo(total, 4.9);
    wall.lineTo(total, 9.8);
    wall.lineTo(0, 9.8);
    b.add(extrude(wall, 0.6), white, [s * 4.9 - 0.3, 0, z0], [0, Math.PI / 2, 0]);
    for (let i = 0; i < bays; i++) {
      const zc = z0 - i * bay - bay / 2;
      for (const f of [-1, 1]) b.add(archRing(bay / 2 - 0.5, bay / 2 - 0.22, 0.05), gold, [s * 4.9 + (f > 0 ? 0.31 : -0.36), 4.9, zc], [0, Math.PI / 2, 0]);
      b.box(gold, [0.06, 0.8, 1], [s * 4.56, 8.8, zc]);
    }
    for (let i = 0; i <= bays; i++) {
      const z = z0 - i * bay;
      b.box(pillar, [0.95, 4.2, 0.95], [s * 4.9, 2.6, z]);
      b.box(white, [1.25, 0.55, 1.25], [s * 4.9, 0.28, z]);
      b.box(white, [1.2, 0.2, 1.2], [s * 4.9, 4.62, z]);
      b.box(gold, [1.28, 0.12, 1.28], [s * 4.9, 4.78, z]);
      b.box(white, [1.4, 0.16, 1.4], [s * 4.9, 4.9, z]);
    }
    b.box(white, [0.5, 0.4, total], [s * 4.45, 9.5, z0 - total / 2]);
  }
  for (let i = 0; i <= bays; i++) {
    b.box(white, [9.2, 0.42, 0.55], [0, 9.6, z0 - i * bay]);
    if (i < bays) b.add(ring(0.75, 1, 0.06), gold, [0, 9.76, z0 - i * bay - bay / 2], [Math.PI / 2, 0, 0]);
  }
  // Pews.
  for (let i = 0; i < 19; i++) {
    const z = -8 - i * 1.42;
    for (const s of [-1, 1]) {
      b.box(wood, [3, 0.09, 0.46], [s * 2.75, 0.52, z]);
      b.box(wood, [3, 0.5, 0.08], [s * 2.75, 0.82, z + 0.24]);
      for (const e of [1.25, 4.25]) b.box(wood, [0.1, 1.05, 0.62], [s * e, 0.53, z + 0.04]);
    }
  }
  // Chancel arch and gilded altar.
  const chancel = new THREE.Shape();
  chancel.moveTo(-9.7, 0);
  chancel.lineTo(-9.7, 9.8);
  chancel.lineTo(9.7, 9.8);
  chancel.lineTo(9.7, 0);
  chancel.lineTo(-9.7, 0);
  chancel.holes.push(archPath(new THREE.Path(), 0, 0.02, 8, 4.4));
  b.add(extrude(chancel, 0.6), white, [0, 0, -40.2]);
  b.add(archRing(4, 4.35, 0.12), gold, [0, 4.4, -39.6]);
  b.box(glow, [18, 10, 0.1], [0, 5, -44.2]);
  for (let k = 0; k < 3; k++) b.box(white, [7.4 - k, 0.22, 3 - k * 0.7], [0, 0.11 + k * 0.22, -41.6 - k * 0.25]);
  b.box(gold, [7, 3.9, 0.35], [0, 2.7, -43.8]);
  b.box(gold, [7.5, 0.28, 0.7], [0, 4.7, -43.7]);
  b.box(gold, [3.4, 1.8, 0.35], [0, 5.7, -43.8]);
  b.box(gold, [3.9, 0.2, 0.6], [0, 6.65, -43.7]);
  b.add(new THREE.CylinderGeometry(1.5, 1.5, 0.3, 28, 1, false, Math.PI / 2, Math.PI), gold, [0, 6.7, -43.8], [Math.PI / 2, 0, 0]);
  for (let k = -2; k <= 2; k++) {
    const x = k * 1.35;
    b.box(glow, [0.62, 1.5, 0.06], [x, 2.8, -43.6]);
    b.add(new THREE.CircleGeometry(0.31, 16, 0, Math.PI), glow, [x, 3.55, -43.57]);
    b.add(new THREE.CylinderGeometry(0.1, 0.12, 3, 10), gold, [x + 0.67, 3, -43.45]);
    b.add(new THREE.CylinderGeometry(0.1, 0.12, 3, 10), gold, [x - 0.67, 3, -43.45]);
  }
  b.box(glow, [0.8, 1.2, 0.06], [0, 5.6, -43.6]);
  b.box(white, [2.6, 0.95, 0.9], [0, 1.1, -41.9]);
  b.box(wood, [2.8, 0.1, 1.05], [0, 1.6, -41.9]);
  // Chandeliers.
  for (const z of [-13.3, -24.9]) {
    b.add(new THREE.CylinderGeometry(0.03, 0.03, 2.3, 6), gold, [0, 8.5, z]);
    b.add(new THREE.SphereGeometry(0.24, 14, 10), gold, [0, 7.3, z]);
    for (const [r, y, n] of [[1.15, 6.95, 10], [0.65, 7.55, 6]] as const) {
      b.add(new THREE.TorusGeometry(r, 0.04, 6, 36), gold, [0, y, z], [Math.PI / 2, 0, 0]);
      for (let k = 0; k < n; k++) {
        const a = (k / n) * Math.PI * 2;
        b.add(new THREE.CylinderGeometry(0.035, 0.035, 0.24, 6), white, [Math.cos(a) * r, y + 0.14, z + Math.sin(a) * r]);
        b.add(new THREE.SphereGeometry(0.075, 8, 6), glow, [Math.cos(a) * r, y + 0.33, z + Math.sin(a) * r]);
      }
    }
  }

  /* ---- bell tower ---- */
  const TX = -14.8;
  const TZ = -4.3;
  b.box(stone, [8.3, 6.1, 8.2], [TX, 3.05, TZ]);
  b.box(coping, [8.8, 0.32, 8.7], [TX, 6.2, TZ]);
  b.box(trim, [8.5, 0.24, 8.4], [TX, 5.9, TZ]);
  for (let k = 0; k < 15; k++) b.add(archRing(0.14, 0.26, 0.14, 0.16), trim, [TX - 3.85 + k * 0.55, 5.45, TZ + 4.1]);
  b.add(streaks([[-4.1, 0], [4.1, 0]], 1.9), stain, [TX, 5.2, TZ + 4.12]);
  for (const [sx, sz] of [[-1, 1], [1, 1], [-1, -1]]) b.add(finial(), coping, [TX + sx * 3.8, 6.35, TZ + sz * 3.8]);

  const tier = (y0: number, h: number, ap: number, wall: THREE.Material, open: boolean) => {
    const w = 2 * ap * Math.tan(Math.PI / 8);
    const aw = open ? 1.3 : 1.15;
    const sill = open ? 0.75 : 1;
    const spring = h * 0.6;
    for (let f = 0; f < 8; f++) {
      const a = (f * Math.PI) / 4;
      const at = (d: number, x = 0): V3 => [TX + Math.sin(a) * d + Math.cos(a) * x, y0, TZ + Math.cos(a) * d - Math.sin(a) * x];
      const s = new THREE.Shape();
      s.moveTo(-w / 2, 0);
      s.lineTo(w / 2, 0);
      s.lineTo(w / 2, h);
      s.lineTo(-w / 2, h);
      s.lineTo(-w / 2, 0);
      s.holes.push(archPath(new THREE.Path(), 0, sill, aw, spring));
      b.add(extrude(s, 0.5, 14), wall, at(ap - 0.5), [0, a, 0]);
      const r = aw / 2;
      const ringAt = at(ap);
      ringAt[1] += spring;
      b.add(archRing(r, r + 0.17, 0.12, spring - sill), open ? brick : trim, ringAt, [0, a, 0]);
      const quoin = at(ap - 0.12, w / 2);
      quoin[1] += h / 2;
      b.box(stone, [0.62, h, 0.42], quoin, [0, a + Math.PI / 8, 0]);
      const wet = at(ap + 0.02);
      wet[1] += h - 0.55;
      b.add(streaks([[-w / 2, 0], [w / 2, 0]], 1.15), stain, wet, [0, a, 0]);
      const window = y0 > 9 && f % 2 === 0;
      if (!open) {
        const back = at(ap - 0.36);
        back[1] += h / 2;
        // On the middle storey the front faces hold real openings; the rest are blind arches.
        b.box(window ? dark : recess, [w * 0.7, h * 0.92, 0.1], back, [0, a, 0]);
      }
      if (open || window) {
        for (let k = -2; k <= 2; k++) {
          const p = at(ap - 0.2, k * 0.24);
          p[1] += sill + 0.3;
          b.add(new THREE.CylinderGeometry(0.05, 0.06, 0.6, 6), metal, p);
        }
        const rail = at(ap - 0.2);
        rail[1] += sill + 0.62;
        b.box(metal, [aw, 0.08, 0.14], rail, [0, a, 0]);
      }
    }
  };
  const octo = (r: number, h: number, y: number, mat: THREE.Material) =>
    b.add(new THREE.CylinderGeometry(r / Math.cos(Math.PI / 8), r / Math.cos(Math.PI / 8), h, 8), mat, [TX, y, TZ], [0, Math.PI / 8, 0]);
  const cornice = (y: number, ap: number) => {
    octo(ap + 0.1, 0.5, y - 0.42, trim);
    octo(ap + 0.28, 0.2, y - 0.08, trim);
    octo(ap + 0.46, 0.24, y + 0.12, coping);
  };
  octo(3.95, 0.3, 6.45, trim);
  tier(6.6, 4.5, 3.78, stone, false);
  cornice(11.4, 3.78);
  tier(11.6, 4.6, 3.55, stone, false);
  cornice(16.5, 3.55);
  octo(3.3, 0.16, 16.74, trim);
  tier(16.8, 4.4, 3.32, brick, true);
  octo(3.3, 0.2, 21.2, trim);
  cornice(21.5, 3.32);
  for (let f = 0; f < 8; f++) {
    const a = (f * Math.PI) / 4;
    for (const [x, big] of [[-0.75, 0], [0, 0], [0.75, 0], [1.42, 1]] as const) {
      const d = 3.4;
      b.box(big ? brick : coping, big ? [0.72, 1, 0.6] : [0.3, 0.62, 0.34], [TX + Math.sin(a) * d + Math.cos(a) * x, 21.75 + (big ? 0.45 : 0.3), TZ + Math.cos(a) * d - Math.sin(a) * x], [0, a + (big ? Math.PI / 8 : 0), 0]);
    }
  }
  b.add(new THREE.CylinderGeometry(0.12, 3.05, 6.3, 8), trim, [TX, 24.8, TZ], [0, Math.PI / 8, 0]);
  b.box(metal, [0.12, 2.3, 0.12], [TX, 29, TZ]);
  b.box(metal, [1.35, 0.12, 0.12], [TX, 29.3, TZ]);

  /* ---- convent wing ---- */
  const CX0 = 10.6;
  const CL = 31;
  const CD = 10;
  const front = new THREE.Shape();
  front.moveTo(0, 0);
  front.lineTo(CL, 0);
  front.lineTo(CL, 4);
  front.lineTo(0, 4);
  front.lineTo(0, 0);
  for (let i = 0; i < 7; i++) front.holes.push(archPath(new THREE.Path(), 2.4 + i * 4.4, 0.02, 2.9, 1.9));
  b.add(extrude(front, 0.7), stone, [CX0, 0, -2.6]);
  b.box(recess, [CL, 4, 0.2], [CX0 + CL / 2, 2, -5.4]);
  b.box(plaster, [CL + 0.4, 0.34, CD + 0.8], [CX0 + CL / 2 + 0.1, 4.15, -6.8]);
  b.box(plaster, [CL, 4.4, CD], [CX0 + CL / 2, 6.4, -6.9]);
  b.box(stone, [0.5, 4, CD], [CX0 + CL - 0.25, 2, -6.9]);
  for (let i = 0; i < 9; i++) {
    // Four sliding capiz sashes on two tracks, all closed.
    const x = CX0 + 2 + i * 3.4;
    b.box(dark, [2.9, 2, 0.06], [x, 6.95, -1.89]);
    for (let k = 0; k < 4; k++) {
      const sx = x - 1.08 + k * 0.72;
      const sz = k % 3 ? -1.74 : -1.81;
      b.box(capiz, [0.66, 1.86, 0.04], [sx, 6.95, sz]);
      for (const e of [-0.34, 0.34]) b.box(white, [0.07, 1.96, 0.08], [sx + e, 6.95, sz]);
      for (const e of [-0.95, 0.4, 0.95]) b.box(white, [0.72, 0.07, 0.08], [sx, 6.95 + e, sz]);
    }
    b.box(white, [3.05, 0.14, 0.42], [x, 5.9, -1.74]);
    b.box(white, [3.05, 0.16, 0.34], [x, 8.02, -1.76]);
    // Ventanilla: the small balustraded opening under the sill.
    b.box(recess, [2.8, 0.85, 0.06], [x, 5.35, -1.89]);
    for (let k = 0; k < 13; k++) b.add(new THREE.CylinderGeometry(0.045, 0.055, 0.85, 6), white, [x - 1.32 + k * 0.22, 5.35, -1.8]);
    b.box(white, [3.05, 0.12, 0.3], [x, 4.88, -1.8]);
    b.box(white, [0.24, 4.3, 0.26], [CX0 + 0.3 + i * 3.4, 6.4, -1.83]);
  }
  const eave = 8.6;
  const ridge = 12.3;
  const [x0, x1, zf, zb] = [CX0 - 0.1, CX0 + CL + 1, -0.8, -13];
  const zm = (zf + zb) / 2;
  const [r0, r1] = [x0 + 4, x1 - 6];
  const tri = (pts: V3[]) => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pts.flat(), 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute(new Array(pts.length * 2).fill(0), 2));
    g.computeVertexNormals();
    return g;
  };
  b.add(tri([[x0, eave, zf], [x1, eave, zf], [r1, ridge, zm], [x0, eave, zf], [r1, ridge, zm], [r0, ridge, zm]]), roofRed);
  b.add(tri([[x1, eave, zb], [x0, eave, zb], [r0, ridge, zm], [x1, eave, zb], [r0, ridge, zm], [r1, ridge, zm]]), roofRed);
  b.add(tri([[x1, eave, zf], [x1, eave, zb], [r1, ridge, zm]]), roofRed);
  b.add(tri([[x0, eave, zb], [x0, eave, zf], [r0, ridge, zm]]), roofRed);
  b.box(white, [CL + 1, 0.16, CD + 2], [CX0 + CL / 2 + 0.4, eave - 0.05, -6.9]);

  /* ---- plaza bollards ---- */
  for (let i = 0; i < 9; i++) {
    const x = -17 + i * 5.4;
    b.box(white, [0.75, 0.3, 0.75], [x, 0.15, 5]);
    b.box(white, [0.55, 1.4, 0.55], [x, 0.9, 5]);
    b.box(white, [0.7, 0.14, 0.7], [x, 1.65, 5]);
    b.add(new THREE.SphereGeometry(0.2, 12, 10), white, [x, 1.88, 5]);
  }

  b.build(group);

  /* ---- parts that move or carry their own texture ---- */
  const doorT = tex.doorTexture();
  const doorMat = new THREE.MeshStandardMaterial({ map: doorT.map, bumpMap: doorT.bump, bumpScale: 3, roughness: 0.55 });
  const leaf = (w: number, spring: number, side: 1 | -1) => {
    // One half of an arched door, hinged at its outer edge (x = 0).
    const s = new THREE.Shape();
    s.moveTo(0, 0);
    s.lineTo(0, spring);
    s.absarc(w, spring, w, Math.PI, Math.PI / 2, true);
    s.lineTo(w, 0);
    s.lineTo(0, 0);
    const g = extrude(s, 0.14);
    const p = g.attributes.position;
    const uv = g.attributes.uv;
    for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w, p.getY(i) / (spring + w));
    const m = new THREE.Mesh(g, doorMat);
    m.castShadow = m.receiveShadow = true;
    if (side < 0) {
      // Mirror for the right-hand leaf without flipping the winding.
      m.rotation.y = Math.PI;
      m.position.z = 0.14;
    }
    const hinge = new THREE.Group();
    hinge.add(m);
    group.add(hinge);
    return hinge;
  };
  const left = leaf(P, DOOR.spring, 1);
  left.position.set(-P, 0.03, -0.75);
  const rightLeaf = leaf(P, DOOR.spring, -1);
  rightLeaf.position.set(P, 0.03, -0.75);
  for (const s of [-1, 1]) {
    leaf(1, 2.6, 1).position.set(s * 6.7 - 1, 0.03, -0.75);
    leaf(1, 2.6, -1).position.set(s * 6.7 + 1, 0.03, -0.75);
  }

  // The builders' stone: a block of its own, standing proud of the masonry.
  const { PLAQUE, MARKER } = tex;
  const block = new THREE.Shape();
  block.moveTo(-PLAQUE.w / 2, -PLAQUE.h / 2);
  for (const [x, y] of [[1, -1], [1, 1], [-1, 1]]) block.lineTo((x * PLAQUE.w) / 2, (y * PLAQUE.h) / 2);
  const cut = tex.plaqueTexture();
  const plaque = new THREE.Mesh(slab(block, 0.2, 0.03, [-PLAQUE.w / 2, -PLAQUE.h / 2, PLAQUE.w, PLAQUE.h]), [
    new THREE.MeshStandardMaterial({ map: cut.map, bumpMap: cut.bump, bumpScale: 5, roughness: 0.95 }),
    new THREE.MeshStandardMaterial({ color: 0xcbc3b3, roughness: 1 }),
  ]);
  plaque.position.set(0, 15.6, 0);
  plaque.castShadow = plaque.receiveShadow = true;
  group.add(plaque);

  // The 1940 historical marker, on the foot of the fluted pilaster to the left of the main door.
  const [mx, my] = [MARKER.w / 2, MARKER.h / 2];
  const casting = new THREE.Shape();
  casting.moveTo(-mx, -my);
  const tab: [number, number][] = [
    [0.2, -my], [0.17, -my - 0.06], [0.135, MARKER.bottom], // the tab with the year; mirrored below
  ];
  [...tab].forEach(([x, y]) => casting.lineTo(-x, y));
  [...tab].reverse().forEach(([x, y]) => casting.lineTo(x, y));
  // Square ears at the corners, narrower sides, and shoulders sweeping up to the oval.
  for (const [x, y] of [[mx, -my], [mx, -my + 0.13], [mx - 0.035, -my + 0.13], [mx - 0.035, my - 0.1], [mx, my - 0.1], [mx, my], [mx - 0.14, my], [mx - 0.14, my - 0.015], [0.3, my - 0.015]]) casting.lineTo(x, y);
  casting.quadraticCurveTo(0.17, my + 0.01, 0.125, my + 0.08);
  casting.absellipse(0, MARKER.crest, 0.125, 0.145, -0.1, Math.PI + 0.1, false, 0);
  casting.quadraticCurveTo(-0.17, my + 0.01, -0.3, my - 0.015);
  for (const [x, y] of [[-mx + 0.14, my - 0.015], [-mx + 0.14, my], [-mx, my], [-mx, my - 0.1], [-mx + 0.035, my - 0.1], [-mx + 0.035, -my + 0.13], [-mx, -my + 0.13]]) casting.lineTo(x, y);
  const face = tex.markerTexture();
  const ironSide = new THREE.MeshStandardMaterial({ color: 0x343c44, roughness: 0.55, metalness: 0.25 });
  const marker = new THREE.Group();
  const panel = new THREE.Mesh(slab(casting, 0.055, 0.012, [-mx, MARKER.bottom, MARKER.w, MARKER.top - MARKER.bottom]), [
    new THREE.MeshStandardMaterial({ map: face.map, bumpMap: face.bump, bumpScale: 3, roughness: 0.55, metalness: 0.1 }),
    ironSide,
  ]);
  panel.castShadow = panel.receiveShadow = true;
  marker.add(panel);
  // The four bolts that hold it.
  for (const x of [-1, 1]) {
    for (const y of [-1, 1]) {
      const bolt = new THREE.Mesh(new THREE.SphereGeometry(0.026, 14, 8), ironSide);
      bolt.scale.z = 0.6;
      bolt.position.set(x * (mx - 0.065), y * (my - 0.055), 0.057);
      marker.add(bolt);
    }
  }
  marker.position.set(-3.55, 2.94, 0.36);
  group.add(marker);

  // Bells: cast with a real inner wall, and hung far enough in that a full swing stays clear of the masonry.
  const bronze = new THREE.MeshStandardMaterial({ color: 0x6a7059, roughness: 0.42, metalness: 0.55, side: THREE.DoubleSide });
  const yokeMat = new THREE.MeshStandardMaterial({ color: 0x5b4030, roughness: 0.85 });
  const profile = [
    [0.001, 0], [0.16, -0.01], [0.25, -0.07], [0.29, -0.17], [0.3, -0.22], [0.315, -0.23], [0.31, -0.27], [0.33, -0.45], [0.375, -0.62], [0.43, -0.74], [0.445, -0.75],
    [0.45, -0.79], [0.52, -0.87], [0.55, -0.92], [0.53, -0.94], [0.47, -0.88], [0.38, -0.74], [0.3, -0.55], [0.26, -0.3], [0.2, -0.12], [0.001, -0.08],
  ].map(([x, y]) => new THREE.Vector2(x, y));
  const bellGeo = new THREE.LatheGeometry(profile, 40);
  const HANG = { r: 1.65, y: 19.72 };
  // `shift` moves a bell along its wall, so it fills the arch as the camera sees it.
  const bells = ([[0, -0.3], [1, 0.3], [7, -0.3]] as const).map(([f, shift]) => {
    const a = (f * Math.PI) / 4;
    const bell = new THREE.Group();
    const parts: [THREE.BufferGeometry, THREE.Material, number][] = [
      [bellGeo, bronze, 0],
      [new THREE.CylinderGeometry(0.022, 0.022, 0.72, 8), yokeMat, -0.44],
      [new THREE.SphereGeometry(0.085, 14, 10), bronze, -0.84],
      [new THREE.CylinderGeometry(0.09, 0.12, 0.16, 12), bronze, 0.06],
      [new THREE.BoxGeometry(0.86, 0.2, 0.2), yokeMat, 0.2],
    ];
    for (const [geo, mat, y] of parts) {
      const m = new THREE.Mesh(geo, mat);
      m.position.y = y;
      m.castShadow = m.receiveShadow = true;
      bell.add(m);
    }
    bell.position.set(TX + Math.sin(a) * HANG.r + Math.cos(a) * shift, HANG.y, TZ + Math.cos(a) * HANG.r - Math.sin(a) * shift);
    // Turn to face the arch first, then swing towards it.
    bell.rotation.order = "YXZ";
    bell.rotation.y = a;
    group.add(bell);
    return bell;
  });
  // The timber frame that carries them.
  for (const [w, d, x, z] of [[5.4, 0.2, 0, 0.75], [5.4, 0.2, 0, -0.75], [0.2, 5.4, 0.62, 0], [0.2, 5.4, -0.62, 0]]) {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(w, 0.22, d), yokeMat);
    beam.position.set(TX + x, HANG.y + 0.42, TZ + z);
    beam.castShadow = beam.receiveShadow = true;
    group.add(beam);
  }

  const bellTarget = new THREE.Mesh(new THREE.CylinderGeometry(3.6, 3.6, 5, 8), new THREE.MeshBasicMaterial());
  bellTarget.position.set(TX, 19, TZ);
  bellTarget.visible = false;
  group.add(bellTarget);

  return { group, doors: [left, rightLeaf], bells, bellTarget };
}
