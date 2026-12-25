import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { buildCasaReal } from "./casa-real-model";

/** Where the visitor can stand. Angles are measured from straight in front of the street side, towards the garden. */
export const VIEWS = {
  corner: { turn: 0.74, lift: 0.12, far: 34, at: [-4.5, 3.9, -5.5] },
  street: { turn: 0, lift: 0.07, far: 31, at: [-9, 3.8, 0] },
  garden: { turn: 1.62, lift: 0.13, far: 33, at: [0, 3.2, -11.5] },
} as const;
export type View = keyof typeof VIEWS;

export type House = { look(view: View): void; dispose(): void };

/** The house on its corner, turned by dragging. It is drawn only when something moves, so at rest it costs nothing. */
export function openHouse(canvas: HTMLCanvasElement, opts: { reducedMotion: boolean; onReady: () => void }): House {
  const small = window.innerWidth < 768;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, small ? 1.6 : 1.75));

  const scene = new THREE.Scene();
  const air = new THREE.Color("#f4efe4");
  scene.background = air;
  scene.fog = new THREE.Fog(air, 48, 105);
  const camera = new THREE.PerspectiveCamera(36, 1, 0.5, 300);
  const sun = new THREE.DirectionalLight(0xfff6e8, 2.7);
  sun.position.set(24, 30, 22);
  sun.target.position.set(-7, 0, -9);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(small ? 2048 : 4096);
  Object.assign(sun.shadow.camera, { left: -30, right: 30, top: 26, bottom: -26, near: 5, far: 90 });
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.04;
  // Nothing in the scene moves, so its shadows are cast once.
  sun.shadow.autoUpdate = false;
  sun.shadow.needsUpdate = true;
  scene.add(new THREE.HemisphereLight(0xf3f8ff, 0xe3dccf, 1.8), sun, sun.target);

  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(200, 32, 16),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: { low: { value: air }, high: { value: new THREE.Color("#a9cfe2") } },
      vertexShader: "varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
      fragmentShader:
        "uniform vec3 low, high; varying vec3 d; void main(){ gl_FragColor = vec4(mix(low, high, smoothstep(0.0, 0.36, normalize(d).y)), 1.0);\n#include <colorspace_fragment>\n}",
    }),
  );
  const ground = new THREE.Mesh(new THREE.CircleGeometry(110, 48).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xe4dccb, roughness: 1 }));
  ground.position.y = -0.03;
  ground.receiveShadow = true;
  scene.add(sky, ground, buildCasaReal());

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

  const controls = new OrbitControls(camera, canvas);
  Object.assign(controls, {
    enableZoom: false,
    enablePan: false,
    rotateSpeed: 0.45,
    // No photograph shows the rear or most of the far side, so the view stops before them.
    minAzimuthAngle: -0.55,
    maxAzimuthAngle: 2.05,
    minPolarAngle: 1.02,
    maxPolarAngle: 1.5,
  });
  canvas.style.touchAction = "pan-y"; // a finger moving up or down still scrolls the page
  controls.addEventListener("change", draw);

  const now = { turn: 0, lift: 0, far: 0, at: new THREE.Vector3() };
  const place = () => {
    // Narrow screens step back until the house fits.
    const far = now.far * Math.max(1, 1.5 / camera.aspect) ** 0.8;
    controls.target.copy(now.at);
    camera.position.set(Math.sin(now.turn) * Math.cos(now.lift), Math.sin(now.lift), Math.cos(now.turn) * Math.cos(now.lift)).multiplyScalar(far).add(now.at);
    controls.update();
    draw();
  };
  let walking = 0;
  const stop = () => cancelAnimationFrame(walking);
  const look = (view: View, atOnce = opts.reducedMotion) => {
    stop();
    const goal = VIEWS[view];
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
      place();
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
      place();
    }
  };
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();
  look("corner", true);

  return {
    look: (view) => look(view),
    dispose() {
      stop();
      cancelAnimationFrame(queued);
      observer.disconnect();
      controls.dispose();
      scene.traverse((o) => {
        if (!(o instanceof THREE.Mesh)) return;
        o.geometry.dispose();
        for (const m of [o.material].flat() as THREE.MeshStandardMaterial[]) {
          m.map?.dispose();
          m.dispose();
        }
      });
      sun.shadow.dispose();
      renderer.dispose();
    },
  };
}
