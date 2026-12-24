/*
 * Waving cloth for a picture, hung from its top edge.
 *
 * Adapted from the cloth cards in ThreeUI Community's "Kage" page (itself a port of Canvas UI's Cloth).
 * MIT License, Copyright (c) 2026 Meng To. Permission is granted, free of charge, to use, copy, modify
 * and distribute this software provided this notice is kept. Provided "as is", without warranty.
 * Full text: node_modules/@designcodeio/threeui/LICENSE
 *
 * A grid of heights follows a wave equation pushed by a gusting wind and by the pointer; the fabric is
 * then lit from its slopes. It stops whenever the picture is off screen or the tab is hidden.
 */

/** Room around the picture, in px, for the cloth to swing into. */
export const BLEED = 48;

const SDF = `
float fabricDist(vec2 p, vec2 size, float radius) {
  vec2 h = size * 0.5;
  float r = min(radius, min(h.x, h.y));
  vec2 q = abs(p - h) - (h - vec2(r));
  return length(max(q, vec2(0.0))) + min(max(q.x, q.y), 0.0) - r;
}`;

const CLOTH_VERT = `#version 300 es
precision highp float;
layout(location = 0) in vec2 aGrid;
layout(location = 1) in vec4 aData;
layout(location = 2) in vec2 aOffset;
uniform vec2 uRes, uOut;
out vec2 vUv, vLocal; out vec3 vNormal; out float vFold;
void main() {
  vUv = aGrid;
  vNormal = vec3(aData.yz, sqrt(max(1.0 - dot(aData.yz, aData.yz), 0.04)));
  vFold = aData.w;
  vLocal = aGrid * uRes;
  vec2 ndc = ((vLocal + aOffset + vec2(${BLEED}.0)) / uOut) * 2.0 - 1.0;
  gl_Position = vec4(ndc.x, -ndc.y, -aData.x / 1200.0, (1200.0 - aData.x) / 1200.0);
}`;

const CLOTH_FRAG = `#version 300 es
precision highp float;
in vec2 vUv, vLocal; in vec3 vNormal; in float vFold;
out vec4 outColor;
uniform sampler2D uContent; uniform vec2 uRes;
${SDF}
void main() {
  vec3 fabric = texture(uContent, clamp(vUv, 0.001, 0.999)).rgb;
  vec3 n = normalize(vNormal);
  vec3 light = normalize(vec3(-0.3, 0.42, 0.86));
  float shade = mix(1.0, (0.58 + 0.42 * dot(n, light)) / (0.58 + 0.42 * light.z) * vFold, 0.72);
  vec3 lit = fabric * shade;
  vec3 halfway = normalize(light + vec3(0.0, 0.0, 1.0));
  float flatSpec = pow(halfway.z, 34.0);
  float spec = max(pow(max(dot(n, halfway), 0.0), 34.0) - flatSpec, 0.0) / (1.0 - flatSpec);
  lit += 0.1 * spec * mix(vec3(1.0), fabric, 0.35);
  float d = fabricDist(vLocal, uRes, 3.0);
  lit *= mix(0.93, 1.0, smoothstep(0.0, 6.0, -d));
  outColor = vec4(clamp(lit, 0.0, 1.0), 1.0) * clamp(0.5 - d, 0.0, 1.0);
}`;

const SHADOW_VERT = `#version 300 es
precision highp float;
layout(location = 0) in vec2 aGrid;
layout(location = 1) in vec4 aData;
layout(location = 2) in vec2 aOffset;
uniform vec2 uRes, uOut;
out vec2 vLocal; out float vLift;
void main() {
  vLift = aData.x;
  vLocal = aGrid * uRes;
  vec2 px = vLocal + aOffset + vec2(${BLEED}.0) + vec2(10.0, 14.0) + vec2(0.3, 0.42) * vLift;
  vec2 ndc = (px / uOut) * 2.0 - 1.0;
  gl_Position = vec4(ndc.x, -ndc.y, 0.0, 1.0);
}`;

const SHADOW_FRAG = `#version 300 es
precision highp float;
in vec2 vLocal; in float vLift;
out vec4 outColor;
uniform vec2 uRes;
${SDF}
void main() {
  float a = 0.25 * smoothstep(0.0, 30.0, -fabricDist(vLocal, uRes, 3.0));
  outColor = vec4(vec3(0.0), a * mix(1.0, 0.55, clamp(vLift / 50.0, 0.0, 1.0)));
}`;

/**
 * Hangs `img` as cloth over `frame` (a positioned element the size of the picture).
 * Returns null when WebGL 2 is unavailable, so the plain photo can stay.
 */
export function hangCloth(frame: HTMLElement, img: HTMLImageElement): (() => void) | null {
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  Object.assign(canvas.style, {
    position: "absolute",
    left: `-${BLEED}px`,
    top: `-${BLEED}px`,
    width: `calc(100% + ${BLEED * 2}px)`,
    height: `calc(100% + ${BLEED * 2}px)`,
    maxWidth: "none",
    pointerEvents: "none",
  });
  const context = canvas.getContext("webgl2", { alpha: true, depth: false, antialias: true, premultipliedAlpha: true });
  if (!context) return null;
  const gl = context;

  // A coarser weave on phones; the constants below keep the motion the same at either size.
  const SEG = window.innerWidth < 768 ? 56 : 96;
  const N = SEG + 1;
  const WAVE = (30 * SEG) / 96;
  const STEP = 1 / 120;
  const WIND = 27;
  const AMPLITUDE = 32;
  const DRAPE = 40;
  const BRUSH = 150;

  function program(vert: string, frag: string) {
    const p = gl.createProgram();
    for (const [type, src] of [[gl.VERTEX_SHADER, vert], [gl.FRAGMENT_SHADER, frag]] as const) {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      gl.attachShader(p, s);
    }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(`Cloth shader: ${gl.getProgramInfoLog(p)}`);
    return { p, res: gl.getUniformLocation(p, "uRes"), out: gl.getUniformLocation(p, "uOut") };
  }
  const shadow = program(SHADOW_VERT, SHADOW_FRAG);
  const cloth = program(CLOTH_VERT, CLOTH_FRAG);

  const grid = new Float32Array(N * N * 2);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) grid.set([x / SEG, y / SEG], (y * N + x) * 2);
  const index = new Uint32Array(SEG * SEG * 6);
  for (let y = 0, o = 0; y < SEG; y++) {
    for (let x = 0; x < SEG; x++, o += 6) {
      const a = y * N + x;
      index.set([a, a + N, a + 1, a + 1, a + N, a + N + 1], o);
    }
  }
  const vData = new Float32Array(N * N * 4);
  const oData = new Float32Array(N * N * 2);
  gl.bindVertexArray(gl.createVertexArray());
  const attribute = (loc: number, size: number, data: Float32Array, usage: number) => {
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, data, usage);
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0);
    return buffer;
  };
  attribute(0, 2, grid, gl.STATIC_DRAW);
  const dataBuffer = attribute(1, 4, vData, gl.DYNAMIC_DRAW);
  const offsetBuffer = attribute(2, 2, oData, gl.DYNAMIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, index, gl.STATIC_DRAW);

  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR);
  for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);

  let width = 1;
  let height = 1;
  function fit() {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    width = Math.max(1, frame.clientWidth);
    height = Math.max(1, frame.clientHeight);
    canvas.width = Math.round((width + BLEED * 2) * ratio);
    canvas.height = Math.round((height + BLEED * 2) * ratio);
    // The photo, cropped the way object-cover crops it.
    const plate = document.createElement("canvas");
    plate.width = Math.round(width * ratio);
    plate.height = Math.round(height * ratio);
    const s = Math.max(plate.width / img.naturalWidth, plate.height / img.naturalHeight);
    const [w, h] = [img.naturalWidth * s, img.naturalHeight * s];
    plate.getContext("2d")!.drawImage(img, (plate.width - w) / 2, (plate.height - h) / 2, w, h);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, plate);
  }

  /* ---- simulation ---- */
  let cur = new Float32Array(N * N);
  let prev = new Float32Array(N * N);
  let next = new Float32Array(N * N);
  const z = new Float32Array(N * N);
  const across = new Float32Array(N);
  const down = new Float32Array(N);
  const hang = Float32Array.from({ length: N }, (_, i) => Math.pow(i / SEG, 1.3));
  let time = Math.random() * 60;
  let gust = 0.6;
  const pointer = { x: 0, y: 0, inside: false };
  const touch = { x: 0, y: 0, vx: 0, vy: 0, s: 0 };

  /** One step of the wave equation. The cloth stiffens as it stretches, so gusts swell instead of breaking. */
  function simulate(dt: number) {
    time += dt * 0.6;
    const k1 = (Math.PI * 2) / (SEG / 1.5);
    const k2 = (Math.PI * 2) / (SEG / 3.8);
    const k3 = (Math.PI * 2) / (SEG / 2.2);
    const drift = 1.8 * Math.sin(0.23 * time);
    for (let i = 0; i < N; i++) {
      across[i] = Math.sin(k1 * i - WAVE * k1 * time + drift) + 0.45 * Math.sin(k2 * i + WAVE * k2 * time * 0.8 + 3);
      down[i] = (0.7 + 0.3 * Math.sin(k3 * i - 1.7 * time)) * hang[i];
    }
    const c2 = WAVE * WAVE;
    const decay = Math.exp(-dt);
    // Row 0 is the pinned edge and never moves.
    for (let y = 1; y < N; y++) {
      const row = y * N;
      const up = row - N;
      const below = Math.min(y + 1, SEG) * N;
      for (let x = 0; x < N; x++) {
        const i = row + x;
        const h = cur[i];
        const lap = cur[row + Math.max(x - 1, 0)] + cur[row + Math.min(x + 1, SEG)] + cur[up + x] + cur[below + x] - 4 * h;
        const to = 2 * h - prev[i] + dt * dt * (c2 * lap - (0.55 + 5 * h * h) * h + WIND * gust * across[x] * down[y]);
        next[i] = Math.min(3.5, Math.max(-3.5, h + (to - h) * decay));
      }
    }
    [prev, cur, next] = [cur, next, prev];
  }

  function press(dt: number) {
    if (touch.s < 0.01) return;
    const reach = Math.min(BRUSH, width * 0.26);
    const rx = (reach / width) * SEG;
    const ry = (reach / height) * SEG;
    const gx = (touch.x / width) * SEG;
    const gy = (touch.y / height) * SEG;
    for (let y = Math.max(1, Math.ceil(gy - 2.5 * ry)); y <= Math.min(SEG, gy + 2.5 * ry); y++) {
      for (let x = Math.max(0, Math.ceil(gx - 2.5 * rx)); x <= Math.min(SEG, gx + 2.5 * rx); x++) {
        const g = Math.exp(-(((x - gx) / rx) ** 2) - ((y - gy) / ry) ** 2);
        if (g < 0.02) continue;
        const i = y * N + x;
        const pull = Math.min(dt * 4, 1) * g;
        const goal = 2.25 * touch.s * g;
        cur[i] += (goal - cur[i]) * pull;
        prev[i] += (goal - prev[i]) * pull;
      }
    }
  }

  function compose() {
    const cw = width / SEG;
    const ch = height / SEG;
    // Smaller banners swing less, or their folds would be deeper than the cloth between them.
    const size = Math.min(1, Math.max(0.36, width / 600));
    const amplitude = AMPLITUDE * size;
    const drape = DRAPE * size * (0.3 + 0.7 * gust);
    const foldScale = 0.01 * (SEG / 96) ** 2;
    for (let i = 0; i < N * N; i++) z[i] = amplitude * Math.tanh(cur[i]) + drape * hang[Math.floor(i / N)];
    for (let y = 0; y < N; y++) {
      const row = y * N;
      const up = Math.max(y - 1, 0) * N;
      const below = Math.min(y + 1, SEG) * N;
      for (let x = 0; x < N; x++) {
        const i = row + x;
        const l = z[row + Math.max(x - 1, 0)];
        const r = z[row + Math.min(x + 1, SEG)];
        const dx = (r - l) / (2 * cw);
        const dy = (z[below + x] - z[up + x]) / (2 * ch);
        const inv = 1 / Math.hypot(dx, dy, 1);
        const fold = 1 - (l + r + z[up + x] + z[below + x] - 4 * z[i]) * foldScale;
        const q = i * 4;
        vData[q] = z[i];
        vData[q + 1] = -dx * inv;
        vData[q + 2] = -dy * inv;
        vData[q + 3] = Math.min(1.06, Math.max(0.86, fold));
      }
    }
    // Cloth does not stretch: a fold pulls the rest of the row and column in.
    const lost = (d: number, dz: number) => d - Math.sqrt(Math.max(d * d - dz * dz, 0));
    const mid = SEG >> 1;
    for (let l = 0; l < N; l++) {
      let sum = 0;
      oData[l * 2 + 1] = 0;
      for (let y = 1; y < N; y++) oData[(y * N + l) * 2 + 1] = -(sum += lost(ch, z[y * N + l] - z[(y - 1) * N + l]));
      const row = l * N;
      sum = 0;
      oData[(row + mid) * 2] = 0;
      for (let x = mid + 1; x < N; x++) oData[(row + x) * 2] = -(sum += lost(cw, z[row + x] - z[row + x - 1]));
      sum = 0;
      for (let x = mid - 1; x >= 0; x--) oData[(row + x) * 2] = sum += lost(cw, z[row + x] - z[row + x + 1]);
    }
  }

  function draw() {
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.bindBuffer(gl.ARRAY_BUFFER, dataBuffer);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, vData);
    gl.bindBuffer(gl.ARRAY_BUFFER, offsetBuffer);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, oData);
    for (const pass of [shadow, cloth]) {
      gl.useProgram(pass.p);
      gl.uniform2f(pass.res, width, height);
      gl.uniform2f(pass.out, width + BLEED * 2, height + BLEED * 2);
      gl.drawElements(gl.TRIANGLES, index.length, gl.UNSIGNED_INT, 0);
    }
  }

  /* ---- loop ---- */
  let raf = 0;
  let last = 0;
  let debt = 0;
  let visible = false;
  function frameStep(now: number) {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    const breeze = 0.6 + 0.35 * Math.sin(time * 0.31 + 1.3) + 0.25 * Math.sin(time * 0.83) * (0.5 + 0.5 * Math.sin(time * 0.17));
    gust += (Math.max(breeze, 0.45) - gust) * Math.min(dt * 2, 1);
    touch.s += ((pointer.inside ? 1 : 0) - touch.s) * Math.min(dt * (pointer.inside ? 8 : 2.5), 1);
    touch.vx += ((pointer.x - touch.x) * 196 - 28 * touch.vx) * dt;
    touch.vy += ((pointer.y - touch.y) * 196 - 28 * touch.vy) * dt;
    touch.x += touch.vx * dt;
    touch.y += touch.vy * dt;
    press(dt);
    for (debt = Math.min(debt + dt, STEP * 5); debt >= STEP; debt -= STEP) simulate(STEP);
    compose();
    draw();
    raf = requestAnimationFrame(frameStep);
  }
  function update() {
    cancelAnimationFrame(raf);
    if (!visible || document.hidden) return;
    last = performance.now();
    raf = requestAnimationFrame(frameStep);
  }

  const onMove = (e: PointerEvent) => {
    const r = frame.getBoundingClientRect();
    pointer.x = e.clientX - r.left;
    pointer.y = e.clientY - r.top;
    if (touch.s < 0.01) Object.assign(touch, { x: pointer.x, y: pointer.y, vx: 0, vy: 0 });
    pointer.inside = true;
  };
  const onLeave = () => {
    pointer.inside = false;
  };

  fit();
  // Start already in motion rather than as a flat sheet.
  for (let i = 0; i < 90; i++) simulate(STEP);
  compose();
  draw();
  frame.append(canvas);

  const sizes = new ResizeObserver(() => {
    if (frame.clientWidth === width && frame.clientHeight === height) return;
    fit();
    compose();
    draw();
  });
  sizes.observe(frame);
  const seen = new IntersectionObserver((entries) => {
    visible = entries[entries.length - 1].isIntersecting;
    update();
  });
  seen.observe(frame);
  frame.addEventListener("pointermove", onMove, { passive: true });
  frame.addEventListener("pointerleave", onLeave);
  frame.addEventListener("pointercancel", onLeave);
  document.addEventListener("visibilitychange", update);

  return () => {
    cancelAnimationFrame(raf);
    sizes.disconnect();
    seen.disconnect();
    frame.removeEventListener("pointermove", onMove);
    frame.removeEventListener("pointerleave", onLeave);
    frame.removeEventListener("pointercancel", onLeave);
    document.removeEventListener("visibilitychange", update);
    canvas.remove();
    gl.getExtension("WEBGL_lose_context")?.loseContext();
  };
}
