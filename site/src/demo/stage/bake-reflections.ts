import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { KEPT_SIZES, SIZES } from "./reflections";

/** How blurred the room is before anything reflects it, in radians. */
const BLUR = 0.04;
/** The faces of the cube as three reads them from a file: in a mirror, unlike those it has just
 * drawn. */
const MIRRORED_FACES = [1, 0, 2, 3, 4, 5];

/** The light of the room as three has it for metal and skin to reflect: a cube seen from inside,
 * smaller and more blurred at each size. The room is grey, so one number is enough for a point.
 * Only for `tools/build-preload-images.js`: the page has it from a file, as to make it takes
 * three seven programs. */
export function bakeReflections() {
  const renderer = new THREE.WebGLRenderer();
  const generator = new THREE.PMREMGenerator(renderer);
  const { texture } = generator.fromScene(new RoomEnvironment(), BLUR);
  const { __webglTexture: cube } = renderer.properties.get(texture) as {
    __webglTexture: WebGLTexture;
  };

  const gl = renderer.getContext() as WebGL2RenderingContext;
  gl.bindFramebuffer(gl.FRAMEBUFFER, gl.createFramebuffer());
  const light = KEPT_SIZES.flatMap((size) =>
    MIRRORED_FACES.flatMap((face) => {
      const side = gl.TEXTURE_CUBE_MAP_POSITIVE_X + face;
      const level = SIZES.indexOf(size);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, side, cube, level);
      const colors = new Uint16Array(size * size * 4);
      gl.readPixels(0, 0, size, size, gl.RGBA, gl.HALF_FLOAT, colors);
      return Array.from({ length: size * size }, (_, i) => {
        const column = i % size;
        return colors[4 * (i - column + size - 1 - column)];
      });
    }),
  );
  return { three: THREE.REVISION, light };
}
