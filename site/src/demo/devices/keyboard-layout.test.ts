import { expect, test } from "vitest";
import { keyboardRows, types } from "./keyboard-layout";

test("one key types each character", () => {
  const typing = (character: string) =>
    keyboardRows
      .flat()
      .filter((key) => types(key, character))
      .map(({ legend }) => legend);
  expect([..."afmn1/. "].map(typing)).toEqual([
    ["A"],
    ["F"],
    ["M"],
    ["N"],
    ["!1"],
    ["?/"],
    [">."],
    [""],
  ]);
});
