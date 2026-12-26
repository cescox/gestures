import { expect, test } from "vitest";
import { stepAt, type Step } from "./steps";

const steps: Step[] = [
  { title: "One", at: 1 },
  { title: "Two", at: 3 },
];

test("is at no step before the first", () => {
  expect(stepAt(steps, 7, 0.5).index).toBe(-1);
});

test("each step lasts until the next, and the last until the end", () => {
  expect(stepAt(steps, 7, 2)).toEqual({ index: 0, progress: 0.5 });
  expect(stepAt(steps, 7, 3)).toEqual({ index: 1, progress: 0 });
  expect(stepAt(steps, 7, 7)).toEqual({ index: 1, progress: 1 });
});
