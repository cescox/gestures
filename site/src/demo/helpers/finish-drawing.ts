import type * as THREE from "three";

/** Waits until the graphics card has done all it has been asked to, while the page goes on. To ask
 * it anything before that stops the page until it has. Programs too: Chrome on a phone cannot say
 * when one is compiled, and three takes it for ready at once. */
export async function finishDrawing(renderer: THREE.WebGLRenderer) {
  const gl = renderer.getContext() as WebGL2RenderingContext;
  const end = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
  if (!end) return;
  gl.flush();
  do await new Promise((resolve) => setTimeout(resolve, 4));
  while (gl.getSyncParameter(end, gl.SYNC_STATUS) === gl.UNSIGNALED);
  gl.deleteSync(end);
}
