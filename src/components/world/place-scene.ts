import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import type { PlaceModel } from "./place-models";

export type Place = { look(view: number): void; dispose(): void };

/** A building turned by dragging. It is drawn only when something moves: a place without wind costs nothing at rest, and none costs anything off screen. */
export async function openPlace(canvas: HTMLCanvasElement, place: PlaceModel, opts: { reducedMotion: boolean; signal: AbortSignal; onReady: () => void }): Promise<Place | null> {
  const { group: building, move } = await place.build();
  if (opts.signal.aborted) return null;
  const k = place.size;
  const small = window.innerWidth < 768;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, small ? 1.6 : 1.75));

  const scene = new THREE.Scene();
  const air = new THREE.Color("#f4efe4");
  scene.background = air;
  scene.fog = new THREE.Fog(air, 48 * k, 105 * k);
  const camera = new THREE.PerspectiveCamera(36, 1, 0.5, 300 * k);
  const sun = new THREE.DirectionalLight(0xfff6e8, 2.7);
  sun.target.position.set(...place.middle);
  sun.position.set(31, 30, 31).multiplyScalar(k).add(sun.target.position);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(small ? 2048 : 4096);
  Object.assign(sun.shadow.camera, { left: -30 * k, right: 30 * k, top: 26 * k, bottom: -26 * k, near: 5, far: 100 * k });
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.04;
  // The wind moves things too little to see in their shadows, so these are cast once.
  sun.shadow.autoUpdate = false;
  sun.shadow.needsUpdate = true;
  scene.add(new THREE.HemisphereLight(0xf3f8ff, 0xe3dccf, 1.8), sun, sun.target);

  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(200 * k, 32, 16),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: { low: { value: air }, high: { value: new THREE.Color("#a9cfe2") } },
      vertexShader: "varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
      fragmentShader:
        "uniform vec3 low, high; varying vec3 d; void main(){ gl_FragColor = vec4(mix(low, high, smoothstep(0.0, 0.36, normalize(d).y)), 1.0);\n#include <colorspace_fragment>\n}",
    }),
  );
  const ground = new THREE.Mesh(new THREE.CircleGeometry(110 * k, 48).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xe4dccb, roughness: 1 }));
  ground.position.y = -0.03;
  ground.receiveShadow = true;
  scene.add(sky, ground, building);

  let queued = 0;
  let ready = false;
  const draw = () => {
    queued ||= requestAnimationFrame(() => {
      queued = 0;
      renderer.render(scene, camera);
      if (ready) return;
      ready = true;
      opts.onReady();
    });
  };

  // The wind blows only while the model is on screen, and not for people who ask for less motion.
  let blowing = 0;
  let last = 0;
  const blow = (t: number) => {
    blowing = requestAnimationFrame(blow);
    move!(Math.min(0.05, Math.max(0, (t - last) / 1000)));
    last = t;
    draw();
  };
  const seen = new IntersectionObserver(([e]) => {
    cancelAnimationFrame(blowing);
    last = performance.now();
    if (e.isIntersecting) blowing = requestAnimationFrame(blow);
  });
  if (move && !opts.reducedMotion) seen.observe(canvas);

  const controls = new OrbitControls(camera, canvas);
  Object.assign(controls, {
    enableZoom: false,
    enablePan: false,
    rotateSpeed: 0.45,
    minAzimuthAngle: place.turn[0],
    maxAzimuthAngle: place.turn[1],
    minPolarAngle: 1.02,
    maxPolarAngle: 1.6,
  });
  canvas.style.touchAction = "pan-y"; // a finger moving up or down still scrolls the page
  controls.addEventListener("change", draw);

  const now = { turn: 0, lift: 0, far: 0, at: new THREE.Vector3() };
  const settle = () => {
    // Narrow screens step back until the house fits.
    const far = now.far * Math.max(1, 1.5 / camera.aspect) ** 0.8;
    controls.target.copy(now.at);
    camera.position.set(Math.sin(now.turn) * Math.cos(now.lift), Math.sin(now.lift), Math.cos(now.turn) * Math.cos(now.lift)).multiplyScalar(far).add(now.at);
    controls.update();
    draw();
  };
  let walking = 0;
  const stop = () => cancelAnimationFrame(walking);
  const look = (view: number, atOnce = opts.reducedMotion) => {
    stop();
    const goal = place.views[view];
    const from = { turn: controls.getAzimuthalAngle(), lift: Math.PI / 2 - controls.getPolarAngle(), far: now.far, at: now.at.clone() };
    const to = new THREE.Vector3(...goal.at);
    const start = performance.now();
    const step = (t: number) => {
      const f = atOnce ? 1 : Math.min(1, Math.max(0, (t - start) / 1100));
      const e = f * f * (3 - 2 * f);
      now.turn = from.turn + (goal.turn - from.turn) * e;
      now.lift = from.lift + (goal.lift - from.lift) * e;
      now.far = from.far + (goal.far - from.far) * e;
      now.at.lerpVectors(from.at, to, e);
      settle();
      if (f < 1) walking = requestAnimationFrame(step);
    };
    step(start);
  };
  controls.addEventListener("start", stop);

  const resize = () => {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    if (now.far) {
      now.turn = controls.getAzimuthalAngle();
      now.lift = Math.PI / 2 - controls.getPolarAngle();
      settle();
    }
  };
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();
  look(0, true);

  return {
    look: (view) => look(view),
    dispose() {
      stop();
      seen.disconnect();
      cancelAnimationFrame(blowing);
      cancelAnimationFrame(queued);
      observer.disconnect();
      controls.dispose();
      scene.traverse((o) => {
        if (!(o instanceof THREE.Mesh)) return;
        o.geometry.dispose();
        for (const m of [o.material].flat() as THREE.MeshStandardMaterial[]) {
          m.map?.dispose();
          m.bumpMap?.dispose();
          m.dispose();
        }
      });
      sun.shadow.dispose();
      renderer.dispose();
    },
  };
}
