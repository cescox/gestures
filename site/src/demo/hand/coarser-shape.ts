import * as THREE from "three";

/** What a hand needs to throw a shadow. The normals too: a shape without them would need graphics
 * programs of its own. */
const NEEDED = ["position", "normal", "skinIndex", "skinWeight"];

/** The same hand with fewer points: one for all those that a bone holds in the same `cell`, a cube
 * with sides this long. It has no skin to show, only what a shadow needs. */
export function coarserShape(shape: THREE.BufferGeometry, cell: number): THREE.BufferGeometry {
  const { position } = shape.attributes;
  /** The points that are kept, by their cell, and where each is among them. */
  const kept: number[] = [];
  const cells = new Map<string, number>();
  const places = Array.from({ length: position.count }, (_, point) => {
    const at = [position.getX(point), position.getY(point), position.getZ(point)];
    // By bone too, or two fingers side by side would become one.
    const key = [mainBoneOf(shape, point), ...at.map((value) => Math.floor(value / cell))].join();
    const place = cells.get(key) ?? kept.push(point) - 1;
    cells.set(key, place);
    return place;
  });

  const indices: number[] = [];
  const all = shape.index!;
  for (let i = 0; i < all.count; i += 3) {
    const [a, b, c] = [0, 1, 2].map((corner) => places[all.getX(i + corner)]);
    if (a !== b && b !== c && c !== a) indices.push(a, b, c);
  }

  const keep = ({ array, itemSize }: THREE.BufferAttribute): THREE.BufferAttribute => {
    const values = kept.flatMap((point) => [
      ...array.subarray(point * itemSize, (point + 1) * itemSize),
    ]);
    const Values = array.constructor as Float32ArrayConstructor;
    return new THREE.BufferAttribute(new Values(values), itemSize);
  };
  const coarser = new THREE.BufferGeometry();
  // Points of its own, and not the hand's: some phones work out even those that no triangle uses.
  for (const name of NEEDED) {
    coarser.setAttribute(name, keep(shape.attributes[name] as THREE.BufferAttribute));
  }
  coarser.setIndex(indices);
  coarser.morphTargetsRelative = shape.morphTargetsRelative;
  for (const name of ["position", "normal"] as const) {
    coarser.morphAttributes[name] = (shape.morphAttributes[name] as THREE.BufferAttribute[]).map(
      keep,
    );
  }
  return coarser;
}

/** The bone that holds a point the most. */
function mainBoneOf({ attributes }: THREE.BufferGeometry, point: number): number {
  const { skinIndex, skinWeight } = attributes;
  const shares = [0, 1, 2, 3].map((i) => skinWeight.getComponent(point, i));
  return skinIndex.getComponent(point, shares.indexOf(Math.max(...shares)));
}
