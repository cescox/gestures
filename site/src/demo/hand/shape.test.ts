import { readFile } from "node:fs/promises";
import { expect, test } from "vitest";
import { unpack } from "../helpers/packed-file";
import { buildShape, type HandHeader } from "./shape";

const bytes = await readFile(new URL("hand.packed", import.meta.url));
const file = await unpack<HandHeader>(new Blob([bytes]).stream());
const shape = buildShape(file);

test("every triangle has three points of the hand, and every point is in one", () => {
  const { header } = file;
  const indices = shape.index!.array;
  expect(indices).toHaveLength(header.faces * 3);
  expect(new Set(indices).size).toBe(header.points);
  expect(indices.every((point) => point < header.points)).toBe(true);
});

test("the hand is as large as a hand", () => {
  shape.computeBoundingBox();
  const { min, max } = shape.boundingBox!;
  const length = min.distanceTo(max) * file.header.scale;
  expect(length).toBeGreaterThan(15);
  expect(length).toBeLessThan(60);
});

test("its skin faces somewhere at every point", () => {
  const { array } = shape.attributes.normal;
  for (let i = 0; i < array.length; i += 3) {
    expect(Math.hypot(array[i], array[i + 1], array[i + 2])).toBeCloseTo(1);
  }
});

test("its bones hold every point whole", () => {
  const { array } = shape.attributes.skinWeight;
  for (let i = 0; i < array.length; i += 4) {
    expect(array[i] + array[i + 1] + array[i + 2] + array[i + 3]).toBeCloseTo(1);
  }
});
