import * as THREE from "three";
import { compileForTexture } from "./compile-for-texture";

/** The side of a shape that throws its shadow, as three has it, by the side that is seen. */
const SHADOW_SIDE = {
  [THREE.FrontSide]: THREE.BackSide,
  [THREE.BackSide]: THREE.FrontSide,
  [THREE.DoubleSide]: THREE.DoubleSide,
};

/** Has the browser compile what draws the shadows, while the page goes on. three's own `compile`
 * leaves it out, and the page would stop for it at the first drawing. */
export function compileShadows(
  renderer: THREE.WebGLRenderer,
  scene: THREE.Scene,
  camera: THREE.Camera,
): Promise<unknown> {
  // One of each kind is enough: those alike share a program.
  const casters = new Map<string, THREE.Mesh>();
  scene.traverse((object) => {
    if (!(object instanceof THREE.Mesh) || !object.castShadow) return;
    const { side: seen, shadowSide } = [object.material].flat()[0] as THREE.Material;
    const side = shadowSide ?? SHADOW_SIDE[seen];
    const kind = [object.type, side, Object.keys(object.geometry.attributes)].join();
    const Kind = object instanceof THREE.SkinnedMesh ? THREE.SkinnedMesh : THREE.Mesh;
    casters.set(kind, new Kind(object.geometry, new THREE.MeshDepthMaterial({ side })));
  });

  // three draws shadows without the scene's fog.
  const { fog } = scene;
  scene.fog = null;
  const compiled = compileForTexture(
    renderer,
    new THREE.Group().add(...casters.values()),
    camera,
    scene,
  );
  scene.fog = fog;
  return compiled;
}
