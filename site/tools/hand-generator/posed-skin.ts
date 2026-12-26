import { readFile } from "node:fs/promises";
import { Bone, BufferAttribute, BufferGeometry, Vector3 } from "three";
import { unpack } from "../../src/demo/helpers/packed-file";
import { Movement, type MovementHeader } from "../../src/demo/hand/movement";
import { buildShape, type HandHeader } from "../../src/demo/hand/shape";

/** The bones of each finger, from the index on, the thumb last. The first of each is in the palm, but
 * for the thumb's. */
const FINGERS = [
  [0, 1, 2, 3],
  [4, 5, 6, 7],
  [8, 9, 10, 11],
  [12, 13, 14, 15],
  [16, 17, 18],
];
const BONE_COUNT = 21;
/** Towards the arm, in the hand's own units. */
const WRIST_START = 0.182;

const url = new URL("../../src/demo/hand/hand.packed", import.meta.url);
const shape = buildShape(await unpack<HandHeader>(new Blob([await readFile(url)]).stream()));
const { position, skinIndex, skinWeight } = shape.attributes;
const grips = shape.morphAttributes.position!;
const points = Array.from({ length: position.count }, (_, point) => point);

/** How much of each point moves with some bones. */
const shareOf = (bones: number[]) =>
  points.map((point) =>
    [0, 1, 2, 3].reduce((sum, k) => {
      const isOne = bones.includes(skinIndex.getComponent(point, k));
      return isOne ? sum + skinWeight.getComponent(point, k) : sum;
    }, 0),
  );

/** The points of each finger, from the index on, the thumb last. */
export const FINGER_POINTS = FINGERS.map((bones) => {
  const share = shareOf(bones.slice(-3));
  return points.filter((point) => share[point] > 0.8);
});
const thumbEnd = shareOf([18]);
export const THUMB_END = points.filter((point) => thumbEnd[point] > 0.7);
/** All but the wrist, which is in the sleeve. */
export const HAND_POINTS = points.filter((point) => position.getZ(point) < WRIST_START);

/** The skin of a hand at a moment, as the page shows it, in centimetres on the desk. */
export type Skin = { places: Vector3[]; normals: Vector3[] };

/** `file` is a movement's. */
export async function loadSkin(file: Uint8Array): Promise<(time: number) => Skin> {
  const movement = new Movement(
    await unpack<MovementHeader>(new Blob([Uint8Array.from(file)]).stream()),
  );
  const bones = Array.from({ length: BONE_COUNT }, () => new Bone());
  return (time) => {
    let grip: number[] = [];
    movement.pose({ bones, setGrip: (shares) => (grip = shares) }, time);
    const rest = new Vector3();
    const byBone = new Vector3();
    const places = points.map((point) => {
      rest.fromBufferAttribute(position, point);
      grips.forEach((change, k) =>
        rest.addScaledVector(byBone.fromBufferAttribute(change, point), grip[k]),
      );
      const place = new Vector3();
      for (let k = 0; k < 4; k++) {
        const { matrixWorld } = bones[skinIndex.getComponent(point, k)];
        byBone.copy(rest).applyMatrix4(matrixWorld);
        place.addScaledVector(byBone, skinWeight.getComponent(point, k));
      }
      return place;
    });
    const surface = new BufferGeometry().setFromPoints(places).setIndex(shape.index);
    surface.computeVertexNormals();
    const facing = surface.attributes.normal as BufferAttribute;
    const normals = points.map((point) => new Vector3().fromBufferAttribute(facing, point));
    return { places, normals };
  };
}

/** How near some points of a skin come to some of another, in centimetres, and how deep they go under
 * it. */
export function gapBetween(skin: Skin, some: number[], other: Skin, others: number[]) {
  let nearest = Infinity;
  let deepest = 0;
  for (const point of some) {
    const place = skin.places[point];
    let best = others[0];
    let distance = Infinity;
    for (const candidate of others) {
      const to = place.distanceToSquared(other.places[candidate]);
      if (to < distance) [best, distance] = [candidate, to];
    }
    nearest = Math.min(nearest, Math.sqrt(distance));
    // Farther than a finger is thick, it is only on the other side of the hand.
    if (distance > 0.9 ** 2) continue;
    deepest = Math.max(deepest, -place.clone().sub(other.places[best]).dot(other.normals[best]));
  }
  return { nearest, deepest };
}
