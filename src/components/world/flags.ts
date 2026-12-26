import * as THREE from "three";
import { FLAG_HEADING, philippineFlagTexture, weaveTexture } from "./barasoain-textures";
import { createFlagCloth, type FlagCloth } from "./flag-cloth";

const HEIGHT = 1.2;
const THICK = 0.022;
const TOP = 8.3;
/** The halyard runs down the lee side of the pole; the flag is clipped to it. */
const LINE = 0.13;

/**
 * One flag as a solid sheet: a front, a back and the cut edge between them, rebuilt from the cloth
 * after each step. Colours darken inside the folds, where less of the sky reaches.
 */
function flagMesh(cloth: FlagCloth, material: THREE.Material) {
  const { nx, ny, pos } = cloth;
  const n = nx * ny;
  const rim: number[] = [];
  for (let i = 0; i < nx - 1; i++) rim.push(i);
  for (let j = 0; j < ny - 1; j++) rim.push(j * nx + nx - 1);
  for (let i = nx - 1; i > 0; i--) rim.push((ny - 1) * nx + i);
  for (let j = ny - 1; j > 0; j--) rim.push(j * nx);
  const R = rim.length;
  const total = n * 2 + R * 2;
  const P = new Float32Array(total * 3);
  const N = new Float32Array(total * 3);
  const C = new Float32Array(total * 3);
  const UV = new Float32Array(total * 2);
  const index: number[] = [];
  for (let j = 0; j < ny; j++) {
    for (let i = 0; i < nx; i++) {
      const a = j * nx + i;
      for (const side of [0, n]) UV.set([i / (nx - 1), 1 - j / (ny - 1)], (a + side) * 2);
      if (i === nx - 1 || j === ny - 1) continue;
      const [b, c, d] = [a + 1, a + nx, a + nx + 1];
      index.push(a, c, b, b, c, d, a + n, b + n, c + n, b + n, d + n, c + n);
    }
  }
  rim.forEach((v, k) => {
    for (const side of [0, R]) UV.set([UV[v * 2], UV[v * 2 + 1]], (n * 2 + side + k) * 2);
    const f = n * 2 + k;
    const g = n * 2 + ((k + 1) % R);
    index.push(f, g, f + R, g, g + R, f + R);
  });
  const geo = new THREE.BufferGeometry();
  const attribute = (name: string, data: Float32Array, size: number) => {
    const at = new THREE.BufferAttribute(data, size);
    if (name !== "uv") at.setUsage(THREE.DynamicDrawUsage);
    geo.setAttribute(name, at);
    return at;
  };
  const live = [attribute("position", P, 3), attribute("normal", N, 3), attribute("color", C, 3)];
  attribute("uv", UV, 2);
  geo.setIndex(index);
  const mesh = new THREE.Mesh(geo, material);
  mesh.frustumCulled = false;
  mesh.receiveShadow = true;

  const update = () => {
    for (let j = 0; j < ny; j++) {
      for (let i = 0; i < nx; i++) {
        const a = j * nx + i;
        const o = a * 3;
        const l = (i > 0 ? a - 1 : a) * 3;
        const r = (i < nx - 1 ? a + 1 : a) * 3;
        const u = (j > 0 ? a - nx : a) * 3;
        const d = (j < ny - 1 ? a + nx : a) * 3;
        const ax = pos[r] - pos[l], ay = pos[r + 1] - pos[l + 1], az = pos[r + 2] - pos[l + 2];
        const bx = pos[u] - pos[d], by = pos[u + 1] - pos[d + 1], bz = pos[u + 2] - pos[d + 2];
        let x = ay * bz - az * by, y = az * bx - ax * bz, z = ax * by - ay * bx;
        const len = Math.sqrt(x * x + y * y + z * z) || 1;
        x /= len; y /= len; z /= len;
        // How far the point sits in a hollow, seen from the front; a hollow on one side is a ridge on the other.
        const hollow =
          i > 0 && i < nx - 1
            ? ((pos[l] + pos[r]) / 2 - pos[o]) * x + ((pos[l + 1] + pos[r + 1]) / 2 - pos[o + 1]) * y + ((pos[l + 2] + pos[r + 2]) / 2 - pos[o + 2]) * z
            : 0;
        for (const s of [1, -1]) {
          const v = s === 1 ? o : o + n * 3;
          const t = (s * THICK) / 2;
          P[v] = pos[o] + x * t; P[v + 1] = pos[o + 1] + y * t; P[v + 2] = pos[o + 2] + z * t;
          N[v] = x * s; N[v + 1] = y * s; N[v + 2] = z * s;
          C[v] = C[v + 1] = C[v + 2] = Math.max(0.68, Math.min(1.04, 1 - s * hollow * 14));
        }
      }
    }
    rim.forEach((v, k) => {
      const f = (n * 2 + k) * 3;
      const h = f + R * 3;
      const o = v * 3;
      const next = rim[(k + 1) % R] * 3;
      const prev = rim[(k + R - 1) % R] * 3;
      // Outwards: along the edge crossed with the cloth's facing.
      const ex = pos[next] - pos[prev], ey = pos[next + 1] - pos[prev + 1], ez = pos[next + 2] - pos[prev + 2];
      const x = N[o], y = N[o + 1], z = N[o + 2];
      let ox = -(ey * z - ez * y), oy = -(ez * x - ex * z), oz = -(ex * y - ey * x);
      const len = Math.sqrt(ox * ox + oy * oy + oz * oz) || 1;
      ox /= len; oy /= len; oz /= len;
      for (let c = 0; c < 3; c++) {
        P[f + c] = P[o + c];
        P[h + c] = P[n * 3 + o + c];
        C[f + c] = C[h + c] = 0.9;
      }
      N[f] = N[h] = ox; N[f + 1] = N[h + 1] = oy; N[f + 2] = N[h + 2] = oz;
    });
    for (const at of live) at.needsUpdate = true;
  };
  return { mesh, update };
}

/** Light polyester: a fine weave, and sunlight that glows through from the far side. */
export function flagMaterial() {
  const weave = weaveTexture();
  weave.repeat.set(24, 12);
  const mat = new THREE.MeshStandardMaterial({ map: philippineFlagTexture(), bumpMap: weave, bumpScale: 0.25, roughness: 0.62, vertexColors: true, side: THREE.DoubleSide });
  mat.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace(
      "#include <lights_fragment_end>",
      `#include <lights_fragment_end>
      #if NUM_DIR_LIGHTS > 0
        float through = max(dot(-normal, directionalLights[0].direction), 0.0);
        reflectedLight.directDiffuse += directionalLights[0].color * material.diffuseColor * through * 0.17;
      #endif`,
    );
  };
  return mat;
}

/** One flag of height `h` with its own cloth, already flying when first seen. Place `mesh` at the top of its hoist. */
export function flyFlag(material: THREE.Material, opts: { h: number; small: boolean; seed: number; delay: number }) {
  const { h, small, seed, delay } = opts;
  const sim = createFlagCloth({ w: h * (2 + FLAG_HEADING), h, nx: small ? 21 : 27, ny: small ? 11 : 14, seed, delay });
  const { mesh, update } = flagMesh(sim, material);
  for (let k = 0; k < 90; k++) sim.step(1 / 30);
  update();
  return {
    mesh,
    move(dt: number) {
      sim.step(dt);
      update();
    },
  };
}

/** Puts a pole with its fittings at each spot and hoists a flag on it. Returns the step that moves them. */
export function raiseFlags(scene: THREE.Scene, spots: THREE.Vector3[], opts: { still: boolean; small: boolean }) {
  const paint = new THREE.MeshStandardMaterial({ color: 0xf2f0ea, roughness: 0.35, metalness: 0.25 });
  const brass = new THREE.MeshStandardMaterial({ color: 0xd9a944, roughness: 0.28, metalness: 0.65 });
  const stone = new THREE.MeshStandardMaterial({ color: 0xe9e3d6, roughness: 0.9 });
  const rope = new THREE.MeshStandardMaterial({ color: 0xf4efe2, roughness: 1 });
  const parts: [THREE.BufferGeometry, THREE.Material][] = [
    // A tapered pole in a stepped plinth, with a flashing collar where they meet.
    [new THREE.CylinderGeometry(0.045, 0.095, 8.2, 20).translate(0, 4.5, 0), paint],
    [new THREE.BoxGeometry(1.25, 0.18, 1.25).translate(0, 0.09, 0), stone],
    [new THREE.BoxGeometry(0.9, 0.28, 0.9).translate(0, 0.32, 0), stone],
    [new THREE.CylinderGeometry(0.11, 0.21, 0.16, 24).translate(0, 0.54, 0), paint],
    // Truck, spindle and ball, and the pulley the halyard runs over.
    [new THREE.CylinderGeometry(0.075, 0.06, 0.1, 20).translate(0, 8.64, 0), paint],
    [new THREE.CylinderGeometry(0.018, 0.018, 0.14, 10).translate(0, 8.74, 0), brass],
    [new THREE.SphereGeometry(0.135, 28, 20).translate(0, 8.9, 0), brass],
    [new THREE.CylinderGeometry(0.05, 0.05, 0.03, 16).rotateX(Math.PI / 2).translate(LINE - 0.04, 8.6, 0), brass],
    // Halyard, cleat, and the two clips that hold the flag.
    [new THREE.CylinderGeometry(0.009, 0.009, 7.35, 6).translate(LINE, 4.93, 0), rope],
    [new THREE.BoxGeometry(0.05, 0.24, 0.035).translate(LINE - 0.02, 1.25, 0), brass],
    [new THREE.TorusGeometry(0.032, 0.009, 8, 16).translate(LINE + 0.02, TOP - 0.05, 0), brass],
    [new THREE.TorusGeometry(0.032, 0.009, 8, 16).translate(LINE + 0.02, TOP - HEIGHT + 0.05, 0), brass],
  ];
  const m = new THREE.Matrix4();
  for (const [geo, mat] of parts) {
    const mesh = new THREE.InstancedMesh(geo, mat, spots.length);
    spots.forEach((p, i) => mesh.setMatrixAt(i, m.setPosition(p)));
    mesh.castShadow = mesh.receiveShadow = true;
    scene.add(mesh);
  }

  const cloth = flagMaterial();
  const flags = spots.map((p, i) => {
    // Gusts come across the plaza, towards the church.
    const flag = flyFlag(cloth, { h: HEIGHT, small: opts.small, seed: 1.3 + i * 1.618, delay: (spots.length - 1 - i) * 0.9 });
    flag.mesh.position.set(p.x + LINE + 0.03, TOP, p.z);
    scene.add(flag.mesh);
    return flag;
  });

  return (dt: number) => {
    if (opts.still || dt <= 0) return;
    for (const f of flags) f.move(dt);
  };
}
