import { readFile } from "node:fs/promises";
import { expect, test } from "vitest";
import { copyFor } from ".";
import type { MovementHeader } from "../../../demo/hand/movement";
import { unpack } from "../../../demo/helpers/packed-file";
import { allLanguages } from "../../../languages";
import { AUTHOR } from "../project";
import { KEYS_TYPED, perKey } from "./typed";

test("the hands press as many keys as the note counts on", async () => {
  const bytes = await readFile("src/demo/hand/movements/typing.packed");
  const { header } = await unpack<MovementHeader>(new Blob([bytes]).stream());
  expect(header.typed).toHaveLength(KEYS_TYPED);
});

test.for(allLanguages)("in %s, a key writes about a character, and never more", (language) => {
  const share = perKey(copyFor(language).onlyWhenYouMeanIt.note);
  expect(share).toBeGreaterThan(0.3);
  expect(share).toBeLessThanOrEqual(1);
});

test.for(allLanguages)("in %s, the credits name the author once", (language) => {
  expect(copyFor(language).footer.credits.split(AUTHOR.name)).toHaveLength(2);
});
