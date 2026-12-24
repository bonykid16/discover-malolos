import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { buildChurch } from "./barasoain-model";
import { raiseFlags } from "./flags";
import { barkTexture, fallingLeafTexture, leafTexture, paverTexture, seeded } from "./barasoain-textures";

/*
 * The 3D world behind the page. The page tells it how far the visitor has scrolled, in chapters
 * (0 = hero, 1 = facade, 2 = bell tower, 3 = nave, 4 = rooftops, 5 = closing view), and it moves
 * the camera between the keys below.
 */

type V3 = [number, number, number];
/** `side` slides the picture sideways on wide screens so the text has clear space beside it (+ = picture right). */
type Key = { at: number; p: V3; t: V3; fov: number; side: number };

const KEYS: Key[] = [
  { at: 0, p: [9, 3.2, 47], t: [-2.5, 11.2, 0], fov: 35, side: 0.2 },
  { at: 1, p: [-5.5, 8, 16.5], t: [0.2, 14.7, 0], fov: 33, side: -0.17 },
  { at: 2, p: [-5, 17.6, 14.5], t: [-14.8, 19.9, -4.3], fov: 42, side: 0.18 },
  { at: 2.26, p: [-5, 10.5, 25], t: [-3, 9, -2], fov: 45, side: 0.06 }, // swings back out over the plaza
  { at: 2.5, p: [0, 3.6, 17], t: [0, 4.2, -3], fov: 47, side: 0 },
  { at: 2.74, p: [0, 2.7, 3.5], t: [0, 3.6, -14], fov: 52, side: 0 },
  { at: 3, p: [0, 2.9, -5.6], t: [0, 4.3, -30], fov: 58, side: 0.14 },
  { at: 3.5, p: [0, 4.4, -29], t: [0, 5, -44], fov: 50, side: 0 },
  // The page fades through cream here, from the altar to the rooftops.
  { at: 3.501, p: [58, 40, 50], t: [6, 4, -8], fov: 36, side: 0 },
  { at: 4, p: [35, 24, 57], t: [3, 9, -6], fov: 36, side: 0 },
  { at: 5, p: [-2, 4.6, 59], t: [-5, 17.4, -4], fov: 38, side: 0 },
];
/** The footer view: what must fit (in metres), the point it is centred on, and how far to the right the camera stands. */
const FOOT = { x: -3, aside: 15, y: 16, z: 2, high: 31, wide: 34, fov: 34 };
const CUT = 3.5;
const SPRING = 7;

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, f: number) => a + (b - a) * f;
const smooth = (a: number, b: number, v: number) => {
  const f = clamp((v - a) / (b - a));
  return f * f * (3 - 2 * f);
};
const damp = (a: number, b: number, k: number, dt: number) => lerp(a, b, 1 - Math.exp(-k * dt));

/**
 * One smooth curve through the camera keys: it never pauses at a key and never swings past one,
 * so the path stays clear of the walls. The two shots on either side of the cut are separate curves.
 */
const TRACKS = [KEYS.filter((k) => k.at <= CUT), KEYS.filter((k) => k.at > CUT)].map((keys) => {
  const x = keys.map((k) => k.at);
  const rows = keys.map((k) => [...k.p, ...k.t, k.fov, k.side]);
  const slopes = rows.map((row, i) =>
    row.map((_, c) => {
      if (i === 0 || i === rows.length - 1) return 0;
      const h0 = x[i] - x[i - 1];
      const h1 = x[i + 1] - x[i];
      const d0 = (rows[i][c] - rows[i - 1][c]) / h0;
      const d1 = (rows[i + 1][c] - rows[i][c]) / h1;
      return d0 * d1 <= 0 ? 0 : (3 * (h0 + h1)) / ((2 * h1 + h0) / d0 + (h1 + 2 * h0) / d1);
    }),
  );
  return (at: number, out: number[]) => {
    let i = 0;
    while (i < x.length - 2 && at > x[i + 1]) i++;
    const h = x[i + 1] - x[i];
    const f = clamp((at - x[i]) / h);
    const g = 1 - f;
    for (let c = 0; c < 8; c++)
      out[c] =
        rows[i][c] * (1 + 2 * f) * g * g + slopes[i][c] * h * f * g * g + rows[i + 1][c] * f * f * (3 - 2 * f) - slopes[i + 1][c] * h * f * f * g;
  };
});

/** Lingers a little at each chapter, while its text is being read, and travels faster in between. */
const linger = (v: number) => {
  const n = Math.floor(v);
  return n + lerp(v - n, smooth(0, 1, v - n), 0.5);
};

const MORNING = new THREE.Color("#fbf8f1");
const LATE = new THREE.Color("#fdf1dc");

export type World = {
  setProgress(p: number): void;
  setPointer(x: number, y: number): void;
  ringBells(): void;
  /** True when the pointer (in -1..1 screen space) is over the belfry. */
  overBells(x: number, y: number): boolean;
  resize(): void;
  /** The strip of screen between the header and the footer at the very end of the page, in pixels. */
  setClosingBand(top: number, bottom: number): void;
  setRunning(on: boolean): void;
  dispose(): void;
};

type Options = {
  reducedMotion: boolean;
  onVeil: (v: number) => void;
  onFrame?: () => void;
  /** Called as each part of the scene is finished, with the share built so far (0 to 1). */
  onBuilt?: (share: number) => void;
  /** Stops the building; the promise is then rejected. */
  signal: AbortSignal;
};

const PARTS = 7;

/** Builds the scene part by part, handing the page back to the browser in between so it can show the progress. */
export async function createWorld(canvas: HTMLCanvasElement, opts: Options): Promise<World> {
  const still = opts.reducedMotion;
  const small = window.innerWidth < 768;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  let parts = 0;
  const built = async () => {
    opts.onBuilt?.(++parts / PARTS);
    await new Promise((r) => setTimeout(r, 16));
    if (!opts.signal.aborted) return;
    renderer.dispose();
    throw opts.signal.reason;
  };
  const maxRatio = Math.min(window.devicePixelRatio || 1, small ? 1.6 : 1.75);
  let quality = 1;

  const scene = new THREE.Scene();
  const air = MORNING.clone();
  const fog = new THREE.Fog(air, 55, 135);
  scene.fog = fog;
  const camera = new THREE.PerspectiveCamera(36, 1, 0.2, 400);

  /* ---- light ---- */
  const hemi = new THREE.HemisphereLight(0xf6fbff, 0xe9d9bd, 1.9);
  const sun = new THREE.DirectionalLight(0xfff4e0, 2.9);
  sun.position.set(-34, 44, 40);
  sun.target.position.set(6, 0, -10);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(small ? 2048 : 4096);
  Object.assign(sun.shadow.camera, { left: -52, right: 52, top: 44, bottom: -44, near: 5, far: 150 });
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.05;
  scene.add(hemi, sun, sun.target);
  for (const [z, power] of [[-12, 42], [-25, 42], [-39, 70]] as const) {
    const lamp = new THREE.PointLight(0xffe9c6, power, 22, 1.7);
    lamp.position.set(0, 6.6, z);
    scene.add(lamp);
  }

  /* ---- sky ---- */
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: { low: { value: air }, high: { value: new THREE.Color("#bfdbe6") } },
    vertexShader: "varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
    fragmentShader:
      "uniform vec3 low, high; varying vec3 d; void main(){ float h = normalize(d).y; gl_FragColor = vec4(mix(low, high, smoothstep(0.06, 0.75, h)), 1.0);\n#include <colorspace_fragment>\n}",
  });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(300, 32, 20), skyMat);
  scene.add(sky);

  /* ---- plaza ---- */
  const pavers = paverTexture();
  pavers.repeat.set(26, 26);
  const plaza = new THREE.Mesh(new THREE.CircleGeometry(130, 64), new THREE.MeshStandardMaterial({ map: pavers, roughness: 1 }));
  plaza.rotation.x = -Math.PI / 2;
  plaza.receiveShadow = true;
  scene.add(plaza);

  await built();

  const church = buildChurch();
  scene.add(church.group);
  await built();

  /* ---- trees: leaf cards turned outwards so they shade like a soft crown ---- */
  const rnd = seeded(77);
  const uTime = { value: 0 };
  const sway = (m: THREE.Material, amount: number) => {
    m.onBeforeCompile = (s) => {
      s.uniforms.uTime = uTime;
      s.vertexShader = "uniform float uTime;\n" + s.vertexShader.replace(
        "#include <project_vertex>",
        `vec4 sw = instanceMatrix * vec4(transformed, 1.0);
         transformed.x += sin(uTime * 1.1 + sw.x * .7 + sw.z * .5) * ${amount.toFixed(3)};
         transformed.y += cos(uTime * 1.4 + sw.x * .9) * ${(amount * 0.6).toFixed(3)};
         #include <project_vertex>`,
      );
    };
  };
  const leafMat = (colors: string[], seed: number) => {
    const m = new THREE.MeshStandardMaterial({ map: leafTexture(colors, seed), alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.9 });
    sway(m, 0.05);
    return m;
  };
  const green = leafMat(["#6f9a55", "#7fa963", "#5f8a4c", "#93b873"], 3);
  const yellow = leafMat(["#e8b84f", "#f0c868", "#e2a93a", "#8fae5e", "#f5d88a"], 4);
  const bark = new THREE.MeshStandardMaterial({ color: 0x9a8570, roughness: 1 });
  const planter = new THREE.MeshStandardMaterial({ color: 0xb9674f, roughness: 0.9 });
  const card = new THREE.PlaneGeometry(1.7, 1.7);
  const tree = (x: number, z: number, h: number, r: number, mat: THREE.Material, leaves: number) => {
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.34, h, 9), bark);
    trunk.position.set(x, h / 2, z);
    trunk.castShadow = true;
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 1.8, 0.55, 24), planter);
    pot.position.set(x, 0.27, z);
    pot.castShadow = pot.receiveShadow = true;
    scene.add(trunk, pot);
    const lobes = Array.from({ length: 7 }, (_, i) => {
      const a = (i / 7) * Math.PI * 2;
      const c = new THREE.Vector3(x + Math.cos(a) * r * 0.62 * rnd() * 1.4, h + r * (0.1 + rnd() * 0.75), z + Math.sin(a) * r * 0.62);
      const limb = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.13, 1, 6), bark);
      const from = new THREE.Vector3(x, h * 0.85, z);
      limb.scale.y = from.distanceTo(c);
      limb.position.copy(from).lerp(c, 0.5);
      limb.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), c.clone().sub(from).normalize());
      limb.castShadow = true;
      scene.add(limb);
      return { c, r: r * (0.42 + rnd() * 0.25) };
    });
    const mesh = new THREE.InstancedMesh(card, mat, leaves);
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const dir = new THREE.Vector3();
    const tint = new THREE.Color();
    for (let i = 0; i < leaves; i++) {
      const lobe = lobes[i % lobes.length];
      dir.set(rnd() - 0.5, rnd() - 0.38, rnd() - 0.5).normalize();
      const pos = lobe.c.clone().addScaledVector(dir, lobe.r * (0.55 + rnd() * 0.5));
      q.setFromUnitVectors(new THREE.Vector3(0, 0, 1), dir.clone().add(new THREE.Vector3(rnd() - 0.5, rnd() * 0.8, rnd() - 0.5)).normalize());
      m.compose(pos, q, new THREE.Vector3().setScalar(0.7 + rnd() * 0.6));
      mesh.setMatrixAt(i, m);
      mesh.setColorAt(i, tint.setHSL(0.13, 0.25, 0.72 + rnd() * 0.26));
    }
    mesh.castShadow = mesh.receiveShadow = true;
    scene.add(mesh);
  };
  const n = small ? 260 : 460;
  tree(-29, -1, 3.6, 3.7, yellow, n);
  tree(37, 13, 4.2, 4, yellow, n);
  tree(-31, -14, 5.5, 5.4, green, n);
  tree(49, -3, 5, 4.8, green, n);
  tree(-41, 18, 4.2, 3.9, green, n);

  await built();

  /* ---- the old tree beside the church: a short trunk, heavy spreading limbs and a thin crown, after photographs ---- */
  {
    const grow = seeded(1885);
    const base = new THREE.Vector3(19.5, 0.45, 7.5);
    const UP = new THREE.Vector3(0, 1, 0);
    const wood: THREE.BufferGeometry[] = [];
    const twigs: { p: THREE.Vector3; d: THREE.Vector3 }[] = [];
    const MAX = 5;
    const limb = (from: THREE.Vector3, dir: THREE.Vector3, len: number, r: number, depth: number) => {
      const steps = 6;
      const pts = [from.clone()];
      const d = dir.clone();
      for (let k = 0; k < steps; k++) {
        // Limbs wander a little and turn towards the light.
        const wander = depth === 0 ? 0.12 : 0.26;
        d.add(new THREE.Vector3((grow() - 0.5) * wander, (grow() - 0.5) * wander + (depth ? 0.035 : 0), (grow() - 0.5) * wander)).normalize();
        pts.push(pts[k].clone().addScaledVector(d, len / steps));
      }
      const curve = new THREE.CatmullRomCurve3(pts);
      const rings = depth === 0 ? 18 : depth < 3 ? 10 : 5;
      const sides = [18, 12, 8, 6, 4, 3][depth];
      const thin = 0.6;
      const tube = new THREE.TubeGeometry(curve, rings, r, sides);
      const pos = tube.attributes.position;
      const uv = tube.attributes.uv;
      const v = new THREE.Vector3();
      for (let i = 0; i <= rings; i++) {
        const t = i / rings;
        const c = curve.getPointAt(t);
        for (let j = 0; j <= sides; j++) {
          const n = i * (sides + 1) + j;
          const a = (j / sides) * Math.PI * 2;
          let f = lerp(1, thin, t);
          // The trunk flares into roots and is ribbed like old wood.
          if (depth === 0) f *= 1 + 0.9 * Math.pow(1 - t, 5) * (1 + 0.45 * Math.cos(a * 5)) + 0.07 * Math.cos(a * 4 + t * 3) + 0.25 * t * t;
          v.fromBufferAttribute(pos, n).sub(c).multiplyScalar(f).add(c);
          pos.setXYZ(n, v.x, v.y, v.z);
          uv.setXY(n, (t * len) / 1.6, Math.max(1, Math.round(r * 5)) * (j / sides));
        }
      }
      tube.computeVertexNormals();
      wood.push(tube);
      if (depth >= MAX - 1) for (const t of [0.35, 0.6, 0.85, 1]) twigs.push({ p: curve.getPointAt(t), d: curve.getTangentAt(t) });
      if (depth === MAX) return;
      const branch = (t: number, angle: number, turn: number, size: number, reach: number) => {
        const p = curve.getPointAt(t);
        const axis = curve.getTangentAt(t);
        const side = new THREE.Vector3().crossVectors(axis, Math.abs(axis.y) > 0.9 ? new THREE.Vector3(1, 0, 0) : UP).normalize().applyAxisAngle(axis, turn);
        limb(p, axis.multiplyScalar(Math.cos(angle)).addScaledVector(side, Math.sin(angle)).normalize(), len * reach, r * lerp(1, thin, t) * size, depth + 1);
      };
      const turn = grow() * Math.PI * 2;
      if (depth === 0) {
        // Four main limbs leave the trunk close together.
        for (let k = 0; k < 4; k++) branch(0.9 + k * 0.03, 0.72 + grow() * 0.35, turn + (k * Math.PI) / 2 + (grow() - 0.5) * 0.5, 0.82 - k * 0.05, 1.55 - k * 0.08);
        return;
      }
      branch(1, 0.16 + grow() * 0.2, turn, 0.98, 0.74);
      branch(0.88, 0.6 + grow() * 0.35, turn + 2.4, 0.72, 0.68);
      branch(0.55 + grow() * 0.12, 0.75 + grow() * 0.35, turn + 4.8, 0.6, 0.6);
    };
    limb(base, new THREE.Vector3(0.1, 1, 0.04).normalize(), 2.7, 0.5, 0);
    const barkT = barkTexture();
    const trunk = new THREE.Mesh(mergeGeometries(wood)!, new THREE.MeshStandardMaterial({ map: barkT.map, bumpMap: barkT.bump, bumpScale: 3, roughness: 1 }));
    wood.forEach((g) => g.dispose());
    trunk.castShadow = trunk.receiveShadow = true;
    const bed = new THREE.Mesh(new THREE.CylinderGeometry(3.7, 3.8, 0.6, 48), planter);
    bed.position.set(base.x, 0.3, base.z);
    const soil = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.4, 0.04, 48), new THREE.MeshStandardMaterial({ color: 0x7c8f57, roughness: 1 }));
    soil.position.set(base.x, 0.62, base.z);
    bed.castShadow = bed.receiveShadow = soil.receiveShadow = true;
    const crown = new THREE.InstancedMesh(card, leafMat(["#5e8443", "#6f964d", "#4f743a", "#86a85c", "#9aa856"], 9), twigs.length);
    const q = new THREE.Quaternion();
    const m = new THREE.Matrix4();
    const tint = new THREE.Color();
    twigs.forEach(({ p, d }, i) => {
      // Each sprig grows on from its twig: the card's foot sits on the wood.
      const size = 0.34 + grow() * 0.26;
      const along = d.clone().add(new THREE.Vector3((grow() - 0.5) * 1.5, grow() * 0.7 - 0.25, (grow() - 0.5) * 1.5)).normalize();
      q.setFromUnitVectors(UP, along).multiply(new THREE.Quaternion().setFromAxisAngle(UP, grow() * Math.PI));
      m.compose(p.clone().addScaledVector(along, size * 0.78), q, new THREE.Vector3().setScalar(size));
      crown.setMatrixAt(i, m);
      crown.setColorAt(i, tint.setHSL(0.17, 0.25, 0.66 + grow() * 0.32));
    });
    crown.castShadow = crown.receiveShadow = true;
    scene.add(trunk, bed, soil, crown);
  }

  await built();

  /* ---- lamp posts ---- */
  const iron = new THREE.MeshStandardMaterial({ color: 0x2c5257, roughness: 0.6 });
  const globe = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffe0a0, emissiveIntensity: 0.35, roughness: 0.3 });
  for (const [x, z] of [[-9, 12], [9.5, 12], [27, 20]]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.12, 4.6, 10), iron);
    post.position.set(x, 2.3, z);
    const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.32, 0.6, 12), iron);
    foot.position.set(x, 0.3, z);
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.3, 18, 14), globe);
    ball.position.set(x, 4.85, z);
    for (const o of [post, foot, ball]) o.castShadow = true;
    scene.add(post, foot, ball);
  }

  /* ---- banderitas: fiesta bunting across the plaza ---- */
  const flagShape = new THREE.BufferGeometry();
  flagShape.setAttribute("position", new THREE.Float32BufferAttribute([-0.27, 0, 0, 0.27, 0, 0, 0, -0.72, 0], 3));
  flagShape.computeVertexNormals();
  const flagMat = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.9 });
  const flagColors = ["#e8b84f", "#2f6f74", "#d3705a", "#fffaf0", "#8fb7b5", "#e79aa0"].map((c) => new THREE.Color(c));
  const lines: [V3, V3][] = [
    [[-18.6, 7.8, -0.3], [18.5, 8.6, 7.5]],
    [[21, 8.6, 8], [37, 8.2, 13]],
  ];
  const flags: { pos: THREE.Vector3; yaw: number; phase: number }[] = [];
  const cord = new THREE.LineBasicMaterial({ color: 0x9c927f });
  for (const [a, z] of lines) {
    const from = new THREE.Vector3(...a);
    const to = new THREE.Vector3(...z);
    const mid = from.clone().lerp(to, 0.5);
    mid.y -= from.distanceTo(to) * 0.075;
    const curve = new THREE.QuadraticBezierCurve3(from, mid, to);
    scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(curve.getPoints(40)), cord));
    const count = Math.floor(curve.getLength() / 0.82);
    const yaw = -Math.atan2(to.z - from.z, to.x - from.x);
    for (let i = 1; i < count; i++) flags.push({ pos: curve.getPointAt(i / count), yaw, phase: i * 0.6 });
  }
  const flagMesh = new THREE.InstancedMesh(flagShape, flagMat, flags.length);
  flags.forEach((_, i) => flagMesh.setColorAt(i, flagColors[i % flagColors.length]));
  flagMesh.frustumCulled = false;
  scene.add(flagMesh);

  /* ---- a row of Philippine flags along the left of the plaza ---- */
  const poles = Array.from({ length: 5 }, (_, i) => new THREE.Vector3(-23, 0, -2 + i * 5.8));
  const moveFlags = raiseFlags(scene, poles, { still, small });

  await built();

  /* ---- falling leaves: pointed, folded along the middle and curled at the tip ---- */
  const petalShape = new THREE.PlaneGeometry(1, 1, 10, 2);
  const lp = petalShape.attributes.position;
  for (let i = 0; i < lp.count; i++) {
    const t = lp.getX(i) + 0.5;
    const body = clamp((t - 0.12) / 0.88);
    const half = Math.max(0.006, 0.072 * Math.sin(Math.PI * Math.pow(body, 0.72)) * (1 - 0.25 * body));
    const s = lp.getY(i) * 2;
    lp.setXYZ(i, (t - 0.5) * 0.34, s * half, Math.abs(s) * half * 0.55 + (t - 0.45) ** 2 * 0.16);
  }
  petalShape.computeVertexNormals();
  const petalCount = still ? 0 : small ? 90 : 190;
  const petals = new THREE.InstancedMesh(petalShape, new THREE.MeshStandardMaterial({ map: fallingLeafTexture(), side: THREE.DoubleSide, roughness: 0.8 }), Math.max(1, petalCount));
  petals.visible = petalCount > 0;
  petals.frustumCulled = false;
  const petalColors = ["#e3ab3a", "#9aab57", "#d08d35", "#edc460", "#7f9a4e", "#b9713a"].map((c) => new THREE.Color(c));
  const BOX = 26;
  const petal = Array.from({ length: petalCount }, (_, i) => {
    petals.setColorAt(i, petalColors[i % petalColors.length]);
    return {
      p: new THREE.Vector3((rnd() - 0.5) * BOX, (rnd() - 0.5) * BOX * 0.7, (rnd() - 0.5) * BOX),
      v: new THREE.Vector3(),
      spin: rnd() * 6,
      rate: 0.8 + rnd() * 1.6,
      fall: 0.45 + rnd() * 0.5,
    };
  });
  scene.add(petals);

  await built();

  /* ---- state ---- */
  let target = 0;
  let prog = 0;
  let pace = 0;
  let time = 0;
  let intro = still ? 1 : 0;
  const mouse = { x: 0, y: 0, sx: 0, sy: 0, vx: 0, vy: 0 };
  let bellEnergy = 0;
  let bellTime = 0;
  const band = { top: 0, bottom: 1 };
  let width = 1;
  let height = 1;
  const eye = new THREE.Vector3();
  const look = new THREE.Vector3();
  const tmp = new THREE.Object3D();
  const ray = new THREE.Raycaster();
  const right = new THREE.Vector3();
  const up = new THREE.Vector3();
  const forward = new THREE.Vector3();

  const shot: number[] = new Array(8).fill(0);

  function placeCamera() {
    TRACKS[prog > CUT ? 1 : 0](prog, shot);
    eye.set(shot[0], shot[1], shot[2]);
    look.set(shot[3], shot[4], shot[5]);
    let fov = shot[6];

    const aspect = width / height;
    // A tall screen sees less to the sides: step back outdoors, widen the lens indoors.
    const tall = clamp((1.5 - aspect) / 1.05);
    const inside = smooth(2.45, 2.7, prog) * (1 - smooth(3.49, 3.501, prog));
    const nearTower = smooth(1.4, 2, prog) * (1 - smooth(2, 2.4, prog));
    forward.subVectors(look, eye).normalize();
    const framed = smooth(0.35, 0.9, prog) * (1 - smooth(3.49, 3.501, prog)); // chapters with a text card
    eye.addScaledVector(forward, -tall * (1 - inside) * lerp(prog > CUT ? 32 : lerp(32, 9, smooth(0, 1, prog)), 7, nearTower));
    fov += tall * lerp(5, 9, inside);
    const across = -tall * lerp(3, 5.5, smooth(4.2, 5, prog)) * (1 - framed);
    // In the closing view a tall screen looks in from the right, which keeps the row of flags apart.
    eye.x += across + tall * 13 * smooth(4.2, 5, prog);
    look.x += across;

    // High over the roofs there is no text to keep clear of, and the haze stands further back.
    const overRoofs = smooth(3.49, 3.501, prog) * (1 - smooth(4.2, 5, prog));
    fog.near = 55 + tall * 45 + overRoofs * 22;
    fog.far = 135 + tall * 50 + overRoofs * 30;

    // Behind the footer: facing the church, sized and raised to fill the strip left above it.
    const end = smooth(5, 6, prog);
    if (end > 0) {
      const strip = Math.max(120, band.bottom - band.top);
      const slope = Math.tan((FOOT.fov * Math.PI) / 360) * 2;
      const dist = Math.max((FOOT.high * height) / strip, (FOOT.wide * height) / width) / slope;
      const lift = ((height / 2 - (band.top + band.bottom) / 2) / height) * dist * slope;
      eye.lerp(tmp.position.set(FOOT.x + FOOT.aside, FOOT.y - lift, FOOT.z + dist), end);
      look.lerp(tmp.position.set(FOOT.x, FOOT.y - lift, FOOT.z), end);
      fov = lerp(fov, FOOT.fov, end);
      fog.near = lerp(fog.near, dist + 10, end);
      fog.far = lerp(fog.far, dist + 90, end);
    }

    // Opening move: come down from above the plaza.
    const e = 1 - Math.pow(1 - intro, 3);
    eye.x += (1 - e) * 5;
    eye.y += (1 - e) * 6;
    eye.z += (1 - e) * 13;

    const drift = lerp(1.7, 0.45, inside);
    // The pointer leans the view, and a slow float keeps it alive while the page is at rest.
    const float = still ? 0 : drift * 0.2;
    eye.x += mouse.sx * drift + Math.sin(time * 0.31) * float;
    eye.y = Math.max(1.2, eye.y - mouse.sy * drift * 0.45 + Math.sin(time * 0.23 + 1) * float * 0.6);

    camera.position.copy(eye);
    camera.lookAt(look);
    camera.fov = fov;
    camera.aspect = aspect;
    // Keep the subject clear of the text: beside it on wide screens; on tall ones, below a headline or above a card.
    const side = shot[7] * (1 - tall);
    const drop = tall * lerp(lerp(0.17, 0.04, overRoofs), -0.2, framed) * (1 - end);
    camera.setViewOffset(width, height, -side * width, -drop * height, width, height);
    camera.updateProjectionMatrix();
    return inside;
  }

  function step(dt: number) {
    time += dt;
    uTime.value = still ? 0 : time;
    intro = Math.min(1, intro + dt / 3.2);
    if (still) prog = Math.round(target);
    else {
      // A critically damped spring: the camera has weight, so it gathers speed and settles without a jerk.
      const pull = Math.exp(-SPRING * dt);
      const gap = prog - linger(target);
      const push = (pace + SPRING * gap) * dt;
      prog = linger(target) + (gap + push) * pull;
      pace = (pace - SPRING * push) * pull;
    }
    const ox = mouse.sx;
    const oy = mouse.sy;
    if (!still) {
      mouse.sx = damp(mouse.sx, mouse.x, 3, dt);
      mouse.sy = damp(mouse.sy, mouse.y, 3, dt);
      mouse.vx = (mouse.sx - ox) / Math.max(dt, 0.001);
      mouse.vy = (mouse.sy - oy) / Math.max(dt, 0.001);
    }
    const inside = placeCamera();
    sky.position.copy(camera.position);
    opts.onVeil(still ? 0 : clamp(1.25 - Math.abs(prog - CUT) / 0.085));

    // The light warms towards late afternoon for the closing view.
    const late = smooth(4.1, 5, prog);
    air.lerpColors(MORNING, LATE, late);
    fog.color.copy(air);
    sun.color.setRGB(1, lerp(0.92, 0.78, late), lerp(0.79, 0.48, late));
    hemi.intensity = lerp(lerp(1.9, 1.55, late), 1.25, inside);

    // Out of sight from inside the church, so the cloth rests there.
    if (inside < 0.5) moveFlags(dt);

    const open = smooth(2.3, 2.62, prog) * (1 - smooth(3.5, 3.6, prog));
    church.doors[0].rotation.y = open * 1.75;
    church.doors[1].rotation.y = -open * 1.75;

    // Bells: a decaying swing after being rung, and a slight sway otherwise.
    bellTime += dt;
    bellEnergy *= Math.exp(-dt * 0.42);
    church.bells.forEach((bell, i) => {
      bell.rotation.x = still ? 0 : Math.sin(bellTime * 3.1 + i * 0.7) * (0.02 + bellEnergy * 0.72);
    });

    flags.forEach((f, i) => {
      const w = still ? 0.15 : Math.sin(time * 2 + f.phase) * 0.32 + Math.sin(time * 3.3 + f.phase * 1.7) * 0.13;
      tmp.position.copy(f.pos);
      tmp.rotation.set(w, f.yaw, 0, "YXZ");
      tmp.scale.setScalar(1);
      tmp.updateMatrix();
      flagMesh.setMatrixAt(i, tmp.matrix);
    });
    flagMesh.instanceMatrix.needsUpdate = true;

    if (petalCount) {
      petals.visible = inside < 0.4;
      camera.matrixWorld.extractBasis(right, up, forward);
      const centre = tmp.position.copy(camera.position).addScaledVector(forward, -BOX * 0.55).clone();
      petal.forEach((o, i) => {
        // Moving the pointer stirs the air; petals drift with it and settle again.
        o.v.addScaledVector(right, mouse.vx * dt * 5).addScaledVector(up, -mouse.vy * dt * 4);
        o.v.multiplyScalar(Math.exp(-dt * 1.5));
        o.p.addScaledVector(o.v, dt);
        o.p.x += (0.5 + Math.sin(time * o.rate + i) * 0.55) * dt;
        o.p.y -= o.fall * dt;
        const wrap = (v: number, c: number, s: number) => c + ((((v - c + s / 2) % s) + s) % s) - s / 2;
        o.p.set(wrap(o.p.x, centre.x, BOX * 1.3), wrap(o.p.y, centre.y, BOX * 0.8), wrap(o.p.z, centre.z, BOX));
        tmp.position.copy(o.p);
        tmp.rotation.set(time * o.rate + o.spin, time * 0.7 * o.rate, o.spin);
        tmp.scale.setScalar(o.p.y < 0.05 || o.p.distanceTo(camera.position) < 3 ? 0 : 1);
        tmp.updateMatrix();
        petals.setMatrixAt(i, tmp.matrix);
      });
      petals.instanceMatrix.needsUpdate = true;
    }
    renderer.render(scene, camera);
    opts.onFrame?.();
  }

  function resize() {
    width = canvas.clientWidth || window.innerWidth;
    height = canvas.clientHeight || window.innerHeight;
    renderer.setPixelRatio(maxRatio * quality);
    renderer.setSize(width, height, false);
    if (still) step(0);
  }

  /* ---- loop ---- */
  let raf = 0;
  let running = false;
  let last = 0;
  let slow = 0;
  let frames = 0;
  function frame(now: number) {
    if (!running) return;
    const gap = (now - last) / 1000;
    last = now;
    step(Math.min(gap, 0.05));
    // The building never moves, so its shadows are drawn once.
    if (renderer.shadowMap.autoUpdate) renderer.shadowMap.autoUpdate = false;
    // On a slow device, lower the resolution instead of dropping frames.
    if (gap < 0.25 && time > 2) {
      slow += gap;
      if (++frames === 45) {
        if (slow / frames > 0.026 && quality > 0.55) {
          quality = Math.max(0.55, quality * 0.82);
          resize();
        }
        slow = frames = 0;
      }
    }
    raf = requestAnimationFrame(frame);
  }

  // The graphics card prepares its programs while the page stays responsive.
  await renderer.compileAsync(scene, camera);
  await built();
  resize();
  return {
    setProgress(p) {
      target = p;
      if (still) step(0);
    },
    setPointer(x, y) {
      mouse.x = x;
      mouse.y = y;
    },
    ringBells() {
      bellEnergy = 1;
      bellTime = 0;
    },
    overBells(x, y) {
      if (Math.abs(prog - 2) > 0.75) return false;
      ray.setFromCamera(new THREE.Vector2(x, -y), camera);
      church.bellTarget.updateWorldMatrix(true, false);
      return ray.intersectObject(church.bellTarget).length > 0;
    },
    resize,
    setClosingBand(top, bottom) {
      band.top = top;
      band.bottom = bottom;
      if (still) step(0);
    },
    setRunning(on) {
      if (still || on === running) return;
      running = on;
      last = performance.now();
      if (on) raf = requestAnimationFrame(frame);
      else cancelAnimationFrame(raf);
    },
    dispose() {
      running = false;
      cancelAnimationFrame(raf);
      scene.traverse((o) => {
        const mesh = o as THREE.Mesh;
        mesh.geometry?.dispose();
        for (const m of [mesh.material ?? []].flat() as THREE.MeshStandardMaterial[]) {
          m.map?.dispose();
          m.bumpMap?.dispose();
          m.dispose();
        }
      });
      renderer.dispose();
    },
  };
}
