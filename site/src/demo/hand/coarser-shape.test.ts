import { readFile } from "node:fs/promises";
import { expect, test } from "vitest";
import { unpack } from "../helpers/packed-file";
import { coarserShape } from "./coarser-shape";
import { buildShape, type HandHeader } from "./shape";

const bytes = await readFile(new URL("hand.packed", import.meta.url));
const file = await unpack<HandHeader>(new Blob([bytes]).stream());
const shape = buildShape(file);
const coarser = coarserShape(shape, 0.35 / file.header.scale);

test("it is much lighter, and uses every point it has", () => {
  expect(coarser.index!.count).toBeLessThan(shape.index!.count * 0.6);
  expect(new Set(coarser.index!.array).size).toBe(coarser.attributes.position.count);
});

test("it is as large as the hand", () => {
  shape.computeBoundingBox();
  coarser.computeBoundingBox();
  const cell = 0.35 / file.header.scale;
  expect(coarser.boundingBox!.min.distanceTo(shape.boundingBox!.min)).toBeLessThan(cell);
  expect(coarser.boundingBox!.max.distanceTo(shape.boundingBox!.max)).toBeLessThan(cell);
});
