import { expect, test } from "vitest";
import { wordsOf } from "./words";

test.for([
  ["Ask Marco. And buy a rope.", ["Ask ", "Marco. ", "And ", "buy ", "a ", "rope."]],
  ["De refuge\u00a0: cinq", ["De ", "refuge\u00a0: ", "cinq"]],
  ["明日、「パン」を買う。", ["明日、", "「パン」", "を", "買う。"]],
] as const)("breaks %s where a line can", ([text, words]) => {
  expect(wordsOf(text)).toEqual(words);
});
