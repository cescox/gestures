import * as THREE from "three";

/** One of three's renderers, with shadows. */
export function createRenderer(parameters: THREE.WebGLRendererParameters): THREE.WebGLRenderer {
  const renderer = new THREE.WebGLRenderer(parameters);
  renderer.shadowMap.enabled = true;
  // To know whether a program is right, the page stops until the graphics card answers.
  renderer.debug.checkShaderErrors = import.meta.env.DEV;
  // Asked now and remembered: later the answer waits for all the graphics card has to do first.
  renderer.capabilities.getMaxAnisotropy();
  return renderer;
}
