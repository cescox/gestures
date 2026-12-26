import { expect, test } from "vitest";
import { approachAt, framingOnTheWay } from "./follow-up";
import type { Framing, ViewCue } from "./stage/views";

test("starts where the device was, with the opening's words", () => {
  expect(approachAt(0)).toEqual({ grown: 0, words: { opening: 1, "follow-up": 0 } });
});

test("is all grown before the scroll is over, and stays so", () => {
  for (const scrolled of [0.8, 1]) {
    expect(approachAt(scrolled)).toEqual({ grown: 1, words: { opening: 0, "follow-up": 1 } });
  }
});

test("shows no words while the device grows into their place", () => {
  expect(approachAt(0.2).words).toEqual({ opening: 0, "follow-up": 0 });
});

const views: ViewCue[] = [
  { view: "display", at: -2 },
  { view: "whole", at: 8 },
];

/** How far the camera has leaned in, from 0 for the whole device to 1 for its display. */
function leanOf(framing: Framing): number {
  if (typeof framing === "string") return framing === "display" ? 1 : 0;
  const [from, to] = [leanOf(framing.from), leanOf(framing.to)];
  return from + (to - from) * framing.progress;
}

test("leans in as the device grows, whatever the time", () => {
  const leanAt = (grown: number, time: number) =>
    leanOf(framingOnTheWay("whole", views, { grown, opened: 1, time }));
  for (const time of [0, 3, 7]) {
    expect([0, 0.5, 1].map((grown) => leanAt(grown, time))).toEqual([0, 0.5, 1]);
  }
});

test("has the camera in the same place whenever the app is closed", () => {
  const leanAt = (time: number) =>
    leanOf(framingOnTheWay("whole", views, { grown: 0.4, opened: 0, time }));
  expect(leanAt(20)).toBe(leanAt(0));
});
