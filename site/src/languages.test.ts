import { expect, test } from "vitest";
import { firstOurs } from "./languages";

test.for([
  [["it-IT", "en"], "it"],
  [["sv", "de-AT"], "de"],
  [["pt-PT"], "pt-BR"],
  [["zh-TW"], "zh-Hant"],
  [["zh-CN"], "zh-Hans"],
  [["sr"], undefined],
] as const)("to a reader of %s, the site speaks %s", ([asked, ours]) => {
  expect(firstOurs(asked)).toBe(ours);
});
