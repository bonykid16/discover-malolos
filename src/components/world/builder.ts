import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

export type V3 = [number, number, number];

/** Collects geometry per material, then merges it so the whole building is a few draw calls. */
export class Builder {
  /** Set to place what follows in the frame of one wall. */
  frame: THREE.Matrix4 | null = null;
  private parts = new Map<THREE.Material, THREE.BufferGeometry[]>();

  add(geo: THREE.BufferGeometry, mat: THREE.Material, pos: V3 = [0, 0, 0], rot: V3 = [0, 0, 0], scale: V3 = [1, 1, 1]) {
    const g = geo.index ? geo.toNonIndexed() : geo.clone();
    g.applyMatrix4(
      new THREE.Matrix4().compose(new THREE.Vector3(...pos), new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)), new THREE.Vector3(...scale)),
    );
    if (this.frame) g.applyMatrix4(this.frame);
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
