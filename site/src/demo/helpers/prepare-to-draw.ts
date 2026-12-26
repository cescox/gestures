import type * as THREE from "three";
import { finishDrawing } from "./finish-drawing";
import { compileShadows } from "./compile-shadows";
import { isWebKit } from "./is-webkit";

/** Has the browser compile the programs that draw a scene. The first time anyone comes here, it is
 * most of the wait. */
export async function compilePrograms(
  renderer: THREE.WebGLRenderer,
  scene: THREE.Scene,
  camera: THREE.Camera,
) {
  await Promise.all([
    renderer.compileAsync(scene, camera),
    compileShadows(renderer, scene, camera),
  ]);
  await finishDrawing(renderer);
}

/** What three has of a program, unless the browser has taken the canvas's memory away meanwhile. */
type Program = { isReady: () => boolean | null } | undefined;

/** Draws a scene once, unseen: the browser finishes each program only as it is first used. One at a
 * time, so that the page never waits for them all, and each as soon as it is compiled, while the
 * others still are. */
export async function drawUnseen(
  renderer: THREE.WebGLRenderer,
  scene: THREE.Scene,
  camera: THREE.Camera,
  compiled: Promise<unknown>,
) {
  const byProgram = new Map<Program, THREE.Object3D[]>();
  scene.traverse((object) => {
    if (!("material" in object) || !object.visible) return;
    const [material] = [object.material].flat();
    const { currentProgram } = renderer.properties.get(material) as { currentProgram?: Program };
    byProgram.set(currentProgram, [...(byProgram.get(currentProgram) ?? []), object]);
  });
  const all = [...byProgram.values()].flat();
  const culled = all.filter((object) => object.frustumCulled);
  const draw = (objects: THREE.Object3D[], withShadows: boolean) => {
    // The camera is not in its place yet, and three does not draw what it cannot see.
    culled.forEach((object) => (object.frustumCulled = false));
    all.forEach((object) => (object.visible = false));
    objects.forEach((object) => (object.visible = true));
    const { autoUpdate } = renderer.shadowMap;
    renderer.shadowMap.autoUpdate = withShadows;
    renderer.render(scene, camera);
    renderer.clear();
    // As it was before the wait, as the page may draw the scene meanwhile.
    renderer.shadowMap.autoUpdate = autoUpdate;
    all.forEach((object) => (object.visible = true));
    culled.forEach((object) => (object.frustumCulled = true));
    return finishDrawing(renderer);
  };

  // Without it three takes every program for ready at once. Safari has it, but finishes none before
  // those it is still compiling, and the page would stop for them all.
  const canSayWhenReady = renderer.extensions.has("KHR_parallel_shader_compile") && !isWebKit;
  if (!canSayWhenReady) await compiled;
  while (byProgram.size) {
    // Not `true`, or it would wait forever for one that went with the memory.
    const ready = [...byProgram].find(([program]) => program?.isReady() !== false);
    if (ready) {
      const [program, objects] = ready;
      byProgram.delete(program);
      await draw(objects, false);
    } else {
      await new Promise((resolve) => setTimeout(resolve, 4));
    }
  }
  // The programs of the shadows are not among those of the materials.
  await compiled;
  await draw(all, true);
}
