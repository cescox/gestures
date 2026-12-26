import * as THREE from "three";
import { rewriteShader } from "../helpers/rewrite-shader";

/** Lower than noon, so the hand has a side in shade, and from the right, so its thumb is the one in
 * it and reads as lower than the palm. */
const SUN = new THREE.Vector3(32, 54, 20);
/** One broad window's light, as several suns in a ring this wide. Their shadows overlap into one
 * that is sharp where a finger touches and softer the higher the hand is. */
const SUN_COUNT = 3;
const RING_RADIUS = 9;

export function createSuns(): THREE.DirectionalLight[] {
  return Array.from({ length: SUN_COUNT }, (_, i) => {
    const angle = (i / SUN_COUNT) * Math.PI * 2;
    const inRing = new THREE.Vector3(Math.cos(angle), 0, Math.sin(angle));
    return createSun(inRing.multiplyScalar(RING_RADIUS).add(SUN));
  });
}

function createSun(position: THREE.Vector3): THREE.DirectionalLight {
  const sun = new THREE.DirectionalLight(0xfffaf4, 3.2 / SUN_COUNT);
  sun.position.copy(position);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.12;
  sun.shadow.radius = 8;
  Object.assign(sun.shadow.camera, {
    left: -30,
    right: 30,
    top: 24,
    bottom: -36,
    near: 1,
    far: 140,
  });
  return sun;
}

/** The desk: only the shadows on it show, so everything stands on the page itself. */
export function createDesk(height: number): THREE.Mesh {
  const plane = new THREE.PlaneGeometry(400, 400).rotateX(-Math.PI / 2);
  const desk = new THREE.Mesh(plane, createShadowMaterial());
  desk.position.y = height;
  desk.receiveShadow = true;
  return desk;
}

/** three makes a desk as dark where one sun is hidden as where all are, so a shadow would have no
 * soft edge. Here each sun darkens it by its share. */
function createShadowMaterial(): THREE.ShadowMaterial {
  const material = new THREE.ShadowMaterial({ opacity: 0.18 });
  const sharedShadow = rewriteShader(THREE.ShaderChunk.shadowmask_pars_fragment, [
    ["float shadow = 1.0", "float shadow = 0.0"],
    [/shadow \*=/g, "shadow +="],
    ["return shadow", "return shadow / float(NUM_DIR_LIGHT_SHADOWS)"],
  ]);
  material.onBeforeCompile = (shader) => {
    shader.fragmentShader = rewriteShader(shader.fragmentShader, [
      ["#include <shadowmask_pars_fragment>", sharedShadow],
    ]);
  };
  return material;
}
