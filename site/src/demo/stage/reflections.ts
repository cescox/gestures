import * as THREE from "three";
import { loadPackedFile } from "../helpers/packed-file";
import reflectionsUrl from "./reflections.packed?url";

/** The sizes three has the room in, in pixels: the smoother a material, the larger the one it
 * reflects. */
export const SIZES = [256, 128, 64, 32, 16, 8];
/** Those in the file. Nothing here is smooth enough for the others. */
export const KEPT_SIZES = SIZES.slice(2);

/** The header of the file. */
export type ReflectionsHeader = {
  /** The version of three that made it. */
  three: string;
};

const FACES = 6;
const OPAQUE = THREE.DataUtils.toHalfFloat(1);

/** The room that metal and skin reflect. */
export async function loadReflections(): Promise<THREE.Texture> {
  const light = (await loadPackedFile<ReflectionsHeader>(reflectionsUrl)).column("light");
  const blank = new Uint16Array(4 * SIZES[0] ** 2);
  let read = 0;
  const levels = SIZES.map((size) =>
    Array.from({ length: FACES }, () => {
      const points = size ** 2;
      if (!KEPT_SIZES.includes(size)) return blank.subarray(0, 4 * points);
      const colors = new Uint16Array(4 * points).fill(OPAQUE);
      for (let i = 0; i < points; i++) colors.fill(light[read++], 4 * i, 4 * i + 3);
      return colors;
    }),
  );

  const faces = Array.from({ length: FACES }, (_, face) => ({
    width: SIZES[0],
    height: SIZES[0],
    mipmaps: SIZES.map((size, i) => ({ data: levels[i][face], width: size, height: size })),
  }));
  // Not compressed, but three takes sizes that are ready made only from this kind.
  const room = new THREE.CompressedCubeTexture(
    faces as never,
    THREE.RGBAFormat as never,
    THREE.HalfFloatType,
  );
  room.colorSpace = THREE.LinearSRGBColorSpace;
  room.minFilter = THREE.LinearMipmapLinearFilter;
  room.magFilter = THREE.LinearFilter;
  room.isPMREMTexture = true;
  room.needsUpdate = true;
  return room;
}
