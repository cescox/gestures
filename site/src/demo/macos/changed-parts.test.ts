import { expect, test } from "vitest";
import { contains, type Point, type Rect } from "../helpers/rect";
import { changedParts } from "./changed-parts";
import { placeOf, type Desktop } from "./desktop";
import { SCREEN } from "./size";
import { listParts, padInWindow, rowBoxes, sheetParts } from "./windows/gestures/layout";

const WHOLE = { x: 0, y: 0, ...SCREEN };
const music = { app: "music", song: { elapsed: 1, isPlaying: true } } as const;
const ourApp = { app: "gestures" } as const;
const place = placeOf(ourApp);

/** Our app in front of the player, with the pointer out of both. */
const desktop: Desktop = {
  windows: [music, ourApp],
  gestures: { actions: {}, idle: 1 },
  pointer: { x: 20, y: 700 },
};
const has = (parts: Rect[], point: Point) => parts.some((part) => contains(part, point));

test("nothing has changed when the desktop is the same", () => {
  expect(changedParts(desktop, structuredClone(desktop))).toEqual([]);
});

test("a song that plays on changes its window, and no other", () => {
  const later = { ...music, song: { ...music.song, elapsed: 2 } };
  expect(changedParts(desktop, { ...desktop, windows: [later, ourApp] })).toEqual([placeOf(music)]);
});

test("a gesture performed in our app changes only its picture of a trackpad", () => {
  const [part, ...others] = changedParts(desktop, {
    ...desktop,
    gestures: { actions: {}, idle: 2 },
  });
  const pad = padInWindow(place);
  expect(others).toEqual([]);
  expect(has([part], pad)).toBe(true);
  expect(part.width * part.height).toBeLessThan(1.1 * pad.width * pad.height);
});

test("the pointer changes where it was and where it is, in one part", () => {
  const outside = { x: 30, y: 600 };
  const parts = changedParts(desktop, { ...desktop, pointer: outside });
  expect(parts).toHaveLength(1);
  expect(has(parts, desktop.pointer!) && has(parts, outside)).toBe(true);
});

test("the pointer going from one row to another changes both, and not all of the window", () => {
  const [from, to] = rowBoxes(place).map(({ box }) => ({ x: box.x + 5, y: box.y + 5 }));
  const parts = changedParts({ ...desktop, pointer: from }, { ...desktop, pointer: to });
  const farEnd = place.width / 2;
  expect(has(parts, { ...from, x: from.x + farEnd })).toBe(true);
  expect(has(parts, { ...to, x: to.x + farEnd })).toBe(true);
  expect(parts).not.toContainEqual(place);
});

test("the pointer going from one line of the open list to another changes both", () => {
  const list: Desktop = {
    ...desktop,
    gestures: { actions: {}, sheet: { row: "Click", opened: 1, isListOpen: true } },
  };
  const { lines } = listParts(sheetParts(place).picker);
  const [from, to] = lines.map(({ box }) => ({ x: box.x + 5, y: box.y + 5 }));
  const parts = changedParts({ ...list, pointer: from }, { ...list, pointer: to });
  const farEnd = lines[0].box.width - 10;
  expect(has(parts, { ...from, x: from.x + farEnd })).toBe(true);
  expect(has(parts, { ...to, x: to.x + farEnd })).toBe(true);
  expect(parts).not.toContainEqual(place);
});

test("all of it changes when a window opens, moves or goes, or something covers it", () => {
  const others: Partial<Desktop>[] = [
    { windows: [music] },
    { windows: [music, { ...ourApp, opened: 0.5 }] },
    { windows: [ourApp, music] },
    { banner: { title: "Resize images", message: "Done", shown: 1 } },
  ];
  for (const change of others) {
    expect(changedParts(desktop, { ...desktop, ...change })).toEqual([WHOLE]);
  }
});
