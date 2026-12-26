import { expect, test } from "vitest";
import { framingAt, type ViewCue } from "./views";

const cues: ViewCue[] = [
  { view: "display", at: 1 },
  { view: "whole", at: 9 },
];

test("starts on the whole device", () => {
  expect(framingAt(cues, 0.5)).toBe("whole");
  expect(framingAt([], 3)).toBe("whole");
});

test("goes to each view in its time, from the one before", () => {
  expect(framingAt(cues, 1)).toEqual({ from: "whole", to: "display", progress: 0 });
  expect(framingAt(cues, 1.7)).toEqual({ from: "whole", to: "display", progress: 0.5 });
  expect(framingAt(cues, 8)).toEqual({ from: "whole", to: "display", progress: 1 });
  expect(framingAt(cues, 9)).toEqual({ from: "display", to: "whole", progress: 0 });
});

test("can be somewhere else from the start", () => {
  const framing = framingAt([{ view: "hands", at: -2 }], 0);
  expect(framing).toEqual({ from: "whole", to: "hands", progress: 1 });
});
