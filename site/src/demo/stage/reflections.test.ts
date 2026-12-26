import { readFile } from "node:fs/promises";
import * as THREE from "three";
import { expect, test } from "vitest";
import { unpack } from "../helpers/packed-file";
import { KEPT_SIZES, SIZES, type ReflectionsHeader } from "./reflections";

const bytes = await readFile(new URL("reflections.packed", import.meta.url));
const sources = import.meta.glob<string>(["../devices/*.ts", "../hand/*.ts", "./*.ts"], {
  query: "?raw",
  import: "default",
  eager: true,
});

test("the reflections were made with this version of three: if not, run `pnpm build:preload-images`", async () => {
  const { header, column } = await unpack<ReflectionsHeader>(new Blob([bytes]).stream());
  expect(header.three).toBe(THREE.REVISION);
  expect(column("light")).toHaveLength(6 * KEPT_SIZES.reduce((sum, size) => sum + size ** 2, 0));
});

test("no material is smooth enough to reflect a size that is not in the file", () => {
  const values = Object.values(sources).flatMap((source) =>
    [...source.matchAll(/roughness: ([\d.]+)/g)].map(([, value]) => Number(value)),
  );
  // three's types leave it out.
  const { lodToRoughness } = THREE.PMREMGenerator as unknown as {
    lodToRoughness: (level: number, last: number) => number;
  };
  const smoothest = lodToRoughness(SIZES.indexOf(KEPT_SIZES[0]), SIZES.length - 1);
  expect(values).not.toHaveLength(0);
  expect(Math.min(...values)).toBeGreaterThan(smoothest);
});
