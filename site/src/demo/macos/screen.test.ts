import { expect, test } from "vitest";
import { placeOf, type Desktop } from "./desktop";
import { whatIsBehind } from "./screen";

const desktop: Desktop = { windows: [{ app: "music" }, { app: "browser" }] };
const [music, browser] = desktop.windows;
/** A point on the player that the browser does not cover. */
const onMusic = { x: placeOf(music).x + placeOf(music).width - 10, y: placeOf(music).y + 100 };

test.for<[string, Desktop]>([
  ["the front window", { windows: [music, { ...browser, tabs: [{ page: "walk" }] }] }],
  ["the pointer on the front window", { ...desktop, pointer: { x: 100, y: 100 } }],
])("what is behind is the same when %s changes", ([, changed]) => {
  expect(whatIsBehind(changed)).toBe(whatIsBehind(desktop));
});

test.for<[string, Desktop]>([
  ["a window behind", { windows: [{ ...music, opened: 0.5 }, browser] }],
  ["the app in front", { windows: [music, { ...browser, inDock: 1 }] }],
  ["the pointer on a window behind", { ...desktop, pointer: onMusic }],
])("what is behind is another when %s changes", ([, changed]) => {
  expect(whatIsBehind(changed)).not.toBe(whatIsBehind(desktop));
});
