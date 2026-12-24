/**
 * Cloth for one flag: a grid of points held together by threads and pushed by the wind.
 *
 * Nothing here plays a wave. Air presses on each patch of cloth according to how squarely the patch
 * faces it, the eddies that wobble the air travel along the flag with the wind, and gravity pulls the
 * fly end down when the wind drops. Each flag has its own eddies; gusts reach them one after another.
 */
export type FlagCloth = {
  /** Points along the flag and down it. */
  nx: number;
  ny: number;
  /** x, y, z of every point, row by row from the top; the hoist is at x = 0 and the top at y = 0. */
  pos: Float32Array;
  step(dt: number): void;
};

const STEP = 1 / 180;
const GRAVITY = 9.8;
/** Push of the air on cloth that faces it, and its drag along the surface, for light polyester. */
const PRESS = 4.6;
const DRAG = 0.36;

export function createFlagCloth(opts: { w: number; h: number; nx: number; ny: number; seed: number; delay: number }): FlagCloth {
  const { w, h, nx, ny, seed, delay } = opts;
  const n = nx * ny;
  const pos = new Float32Array(n * 3);
  const old = new Float32Array(n * 3);
  const vel = new Float32Array(n * 3);
  const dx = w / (nx - 1);
  const dy = h / (ny - 1);
  for (let j = 0; j < ny; j++) {
    for (let i = 0; i < nx; i++) {
      const o = (j * nx + i) * 3;
      const x = i * dx;
      pos[o] = x * 0.93;
      pos[o + 1] = -j * dy - x * 0.2;
      pos[o + 2] = Math.sin(x * 2.4 + seed) * 0.12 * x;
    }
  }

  // Threads: along and across the weave, then the two diagonals, then every second point against creasing.
  const links: number[] = [];
  const add = (a: number, b: number, rest: number, stiff: number) => links.push(a, b, rest, stiff);
  const diagonal = Math.hypot(dx, dy);
  for (let j = 0; j < ny; j++) {
    for (let i = 0; i < nx; i++) {
      const a = j * nx + i;
      if (i + 1 < nx) add(a, a + 1, dx, 1);
      if (j + 1 < ny) add(a, a + nx, dy, 1);
      if (i + 1 < nx && j + 1 < ny) {
        add(a, a + nx + 1, diagonal, 0.35);
        add(a + 1, a + nx, diagonal, 0.35);
      }
      // The sewn hem at the fly end is stiffer than the open cloth.
      if (i + 2 < nx) add(a, a + 2, dx * 2, 0.05);
      if (j + 2 < ny) add(a, a + 2 * nx, dy * 2, i === nx - 1 ? 0.35 : 0.05);
    }
  }
  const count = links.length / 4;
  const from = Uint16Array.from({ length: count }, (_, k) => links[k * 4]);
  const to = Uint16Array.from({ length: count }, (_, k) => links[k * 4 + 1]);
  const rest = Float32Array.from({ length: count }, (_, k) => links[k * 4 + 2]);
  const stiff = Float32Array.from({ length: count }, (_, k) => links[k * 4 + 3]);

  let time = seed * 7.3;
  let carried = seed * 11.7; // how far the air has travelled past this flag
  let flip = false;
  // The eddies change slowly next to the cloth, so they are worked out every other step.
  const eddies = new Float32Array(n * 2);

  function substep() {
    time += STEP;
    // The same gusts for the whole row, a moment later at each flag, over a breeze of the flag's own.
    const g = time - seed * 7.3 - delay;
    const gust = 0.55 * Math.sin(g * 0.43) + 0.45 * Math.sin(g * 0.71 + 1.9) + 0.3 * Math.sin(g * 1.13 + 0.6);
    const own = Math.sin(time * 0.57 + seed * 3) + 0.6 * Math.sin(time * 1.31 + seed * 5);
    const speed = Math.max(2.4, 6.1 + 1.7 * gust + 0.75 * own);
    const turn = -0.1 + 0.13 * Math.sin(time * 0.29 + seed) + 0.07 * Math.sin(g * 0.53);
    const wx = speed * Math.cos(turn);
    const wz0 = speed * -Math.sin(turn);
    carried += speed * 0.68 * STEP;
    const rough = speed * (0.26 + 0.07 * Math.sin(time * 0.83 + seed * 2));

    for (let j = 0; j < ny; j++) {
      for (let i = 0; i < nx; i++) {
        const p = j * nx + i;
        const o = p * 3;
        // The patch's facing, from its neighbours.
        const l = (i > 0 ? p - 1 : p) * 3;
        const r = (i < nx - 1 ? p + 1 : p) * 3;
        const u = (j > 0 ? p - nx : p) * 3;
        const d = (j < ny - 1 ? p + nx : p) * 3;
        const ax = pos[r] - pos[l], ay = pos[r + 1] - pos[l + 1], az = pos[r + 2] - pos[l + 2];
        const bx = pos[u] - pos[d], by = pos[u + 1] - pos[d + 1], bz = pos[u + 2] - pos[d + 2];
        let cx = ay * bz - az * by, cy = az * bx - ax * bz, cz = ax * by - ay * bx;
        const len = Math.sqrt(cx * cx + cy * cy + cz * cz) || 1;
        cx /= len; cy /= len; cz /= len;

        // Eddies: carried along with the wind, slanted and uneven down the flag.
        if (flip) {
          const s = pos[o] - carried;
          const y = pos[o + 1];
          eddies[p * 2] =
            Math.sin(2.1 * s + 0.9 * y + seed) * (0.75 + 0.25 * Math.sin(0.37 * s + seed * 4)) +
            0.55 * Math.sin(3.7 * s - 1.7 * y + seed * 2.3) +
            0.3 * Math.sin(6.4 * s + 2.6 * y + seed * 5.1);
          eddies[p * 2 + 1] = 0.35 * Math.sin(1.6 * s + 2.2 * y + seed * 1.7);
        }
        const rx = wx - vel[o];
        const ry = rough * eddies[p * 2 + 1] - vel[o + 1];
        const rz = wz0 + rough * eddies[p * 2] - vel[o + 2];
        const face = rx * cx + ry * cy + rz * cz;
        const flow = Math.sqrt(rx * rx + ry * ry + rz * rz);
        const push = PRESS * face * Math.min(flow, 9);
        const drag = DRAG * Math.min(flow, 9);
        vel[o] += (push * cx + drag * (rx - face * cx)) * STEP;
        vel[o + 1] += (push * cy + drag * (ry - face * cy) - GRAVITY) * STEP;
        vel[o + 2] += (push * cz + drag * (rz - face * cz)) * STEP;
      }
    }
    for (let k = 0; k < n * 3; k++) {
      old[k] = pos[k];
      pos[k] += vel[k] * STEP;
    }

    // Threads barely stretch. Alternate the order so no side of the flag is favoured.
    flip = !flip;
    for (let q = 0; q < count; q++) {
      const k = flip ? q : count - 1 - q;
      const a = from[k];
      const b = to[k];
      const wa = a % nx ? 1 : 0;
      const wb = b % nx ? 1 : 0;
      if (wa + wb === 0) continue;
      const i = a * 3;
      const j = b * 3;
      const x = pos[j] - pos[i], y = pos[j + 1] - pos[i + 1], z = pos[j + 2] - pos[i + 2];
      const len = Math.sqrt(x * x + y * y + z * z) || 1e-6;
      const f = (stiff[k] * (len - rest[k])) / len / (wa + wb);
      pos[i] += x * f * wa; pos[i + 1] += y * f * wa; pos[i + 2] += z * f * wa;
      pos[j] -= x * f * wb; pos[j + 1] -= y * f * wb; pos[j + 2] -= z * f * wb;
    }
    for (let j = 0; j < ny; j++) {
      const root = j * nx * 3;
      // Clipped to the halyard top and bottom; between the clips the heading bows a little.
      const slack = Math.sin((Math.PI * j) / (ny - 1)) * 0.05;
      const lean = pos[root + 5] / dx;
      pos[root] = slack;
      pos[root + 1] = -j * dy;
      pos[root + 2] = slack * Math.max(-1, Math.min(1, lean));
      // No point can be further from the pole than its length of cloth.
      for (let i = 1; i < nx; i++) {
        const o = root + i * 3;
        const x = pos[o] - pos[root], y = pos[o + 1] - pos[root + 1], z = pos[o + 2] - pos[root + 2];
        const len = Math.sqrt(x * x + y * y + z * z);
        const max = i * dx * 1.01;
        if (len <= max) continue;
        const f = max / len;
        pos[o] = pos[root] + x * f; pos[o + 1] = pos[root + 1] + y * f; pos[o + 2] = pos[root + 2] + z * f;
      }
    }
    for (let k = 0; k < n * 3; k++) vel[k] = ((pos[k] - old[k]) / STEP) * 0.999;
  }

  let debt = 0;
  return {
    nx,
    ny,
    pos,
    step(dt) {
      debt = Math.min(debt + dt, STEP * 7);
      for (; debt >= STEP; debt -= STEP) substep();
    },
  };
}
