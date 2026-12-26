import { readFile } from "node:fs/promises";
import { DoubleSide, Mesh, MeshBasicMaterial, Raycaster, Vector3 } from "three";
import { expect, test } from "vitest";
import { unpack } from "../helpers/packed-file";
import { buildShape, type HandHeader } from "./shape";
import { createSleeveShape } from "./sleeve";

const FOREARM_BONE = 20;
/** A ray from every point of the skin takes longer than a test is given, on a busy computer. */
const timeout = 30_000;

test("the sleeve covers the forearm all round, to where the scan ends", { timeout }, async () => {
  const bytes = await readFile(new URL("hand.packed", import.meta.url));
  const hand = buildShape(await unpack<HandHeader>(new Blob([bytes]).stream()));
  const { position, normal, skinIndex, skinWeight } = hand.attributes;
  const sleeve = new Mesh(createSleeveShape(0), new MeshBasicMaterial({ side: DoubleSide }));

  const forearm = Array.from({ length: position.count }, (_, point) => point).filter((point) =>
    [0, 1, 2, 3].some(
      (i) =>
        skinIndex.getComponent(point, i) === FOREARM_BONE &&
        skinWeight.getComponent(point, i) > 0.5,
    ),
  );
  expect(forearm.length).toBeGreaterThan(1000);
  const bare = forearm.filter((point) => {
    const skin = new Vector3().fromBufferAttribute(position, point);
    const outwards = new Vector3().fromBufferAttribute(normal, point);
    return !new Raycaster(skin, outwards).intersectObject(sleeve).length;
  });
  expect(bare).toEqual([]);
});
