import { expect, test } from "vitest";
import type { Desktop } from "./desktop";
import { shownOf } from "./passing";
import { passTime } from "./time";

const withSong = (elapsed: number, isPlaying: boolean): Desktop => ({
  windows: [{ app: "music", song: { elapsed, isPlaying } }, { app: "browser" }],
});

test("a song goes on a second at a time", () => {
  expect(passTime(withSong(80, true), 0, 1.5)).toEqual(withSong(81, true));
});

test("a song that is stopped stays where it is", () => {
  expect(passTime(withSong(80, false), 0, 9)).toEqual(withSong(80, false));
});

test("time passes the same in one step or in many", () => {
  const inTwoSteps = passTime(passTime(withSong(80, true), 0, 0.7), 0.7, 2.2);
  expect(inTwoSteps).toEqual(passTime(withSong(80, true), 0, 2.2));
});

test("a notification goes by itself once it has been read", () => {
  const banner = {
    title: "Resize images",
    message: "24 photos, ready to send",
    shown: 1,
  } as const;
  const shownAfter = (seconds: number) =>
    shownOf(passTime({ windows: [], banner }, 0, seconds).banner!);
  expect([1, 9].map(shownAfter)).toEqual([1, 0]);
});
