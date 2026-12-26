// Makes a movement of the hands again from its score, `hand-generator/scores/NAME.json`:
// `pnpm build:movement NAME`, or every one without a name. `pnpm test` then says whether the hands
// still move as real ones do.

import { readdir, writeFile } from "node:fs/promises";
import { basename } from "node:path";
import { argv } from "node:process";
import { generateMovement } from "./hand-generator/generate-movement.ts";
import { fileName, readScore, SIDES } from "./hand-generator/score.ts";

const movements = new URL("../src/demo/hand/movements/", import.meta.url);
const scores = await readdir(new URL("hand-generator/scores/", import.meta.url));
const asked = argv.slice(2);
const names = asked.length > 0 ? asked : scores.map((file) => basename(file, ".json"));

for (const name of names) {
  const score = await readScore(name);
  for (const side of SIDES.filter((side) => score[side])) {
    const { bytes } = generateMovement(score, side);
    await writeFile(new URL(fileName(name, side), movements), bytes);
    console.log(
      `${fileName(name, side)}: ${score.seconds} s, ${(bytes.length / 1000).toFixed(1)} KB`,
    );
  }
}
