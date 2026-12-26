import * as THREE from "three";

/** Has the browser compile what draws `scene` into a texture, while the page goes on. three has
 * other programs for that than for the canvas. The lights are those of `lit`. The materials in it
 * may not be disposed of, or three throws the programs away with them. */
export function compileForTexture(
  renderer: THREE.WebGLRenderer,
  scene: THREE.Object3D,
  camera: THREE.Camera,
  lit: THREE.Scene,
): Promise<unknown> {
  const texture = new THREE.WebGLRenderTarget(1, 1);
  renderer.setRenderTarget(texture);
  const compiled = renderer.compileAsync(scene, camera, lit);
  renderer.setRenderTarget(null);
  texture.dispose();
  return compiled;
}
