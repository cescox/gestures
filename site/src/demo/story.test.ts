import { expect, test } from "vitest";
import { closeTab } from "./macos/actions/close-tab";
import { middleDrag } from "./macos/actions/middle-drag";
import { openApp } from "./macos/actions/open-app";
import { openLink } from "./macos/actions/open-link";
import type { Desktop } from "./macos/desktop";
import { Story } from "./story";

const opening: Desktop = {
  windows: [{ app: "browser", tabs: [{ page: "walk" }, { page: "radio" }] }],
  pointer: { x: 100, y: 100 },
};

/** Scrolls for a second, and makes two gestures: at 2 and at 4 seconds. */
const hand = {
  duration: 6,
  recognisedAt: [2, 4],
  gestureAgeAt: (time: number) => (time < 4 ? time - 2 : time - 4),
  scrolledAt: (time: number) => -Math.min(1, time),
  pointedAt: (time: number) => ({ x: time < 6 ? 1 : 0, y: 0 }),
  draggedAt: () => ({ x: 0, y: 0 }),
  clickedAt: [],
  typed: [],
};
const actions = [openLink, closeTab];
const story = new Story({ opening, hand, actions });

const tabsAt = (time: number, of = story) => of.desktopAt(time).windows[0].tabs!;
const pagesAt = (time: number, of = story) => tabsAt(time, of).map(({ page }) => page);

test("needs one action for each gesture", () => {
  expect(() => new Story({ opening, hand, actions: [openLink] })).toThrow("2 gestures");
});

test("opens no tab until the gesture is recognised", () => {
  expect(pagesAt(2)).toEqual(["walk", "radio"]);
  expect(pagesAt(2.1)).toEqual(["walk", "bread", "radio"]);
});

test("carries an action out over its own time", () => {
  expect(tabsAt(2 + openLink.duration / 2)[1].opened).toBeCloseTo(0.5);
  expect(tabsAt(3)[1].opened).toBe(1);
});

test("scrolls the page that was read then, and not the one after", () => {
  expect(tabsAt(3)[0].scrolled).toBeGreaterThan(0);
  expect(tabsAt(5)[0]).toEqual({ page: "bread", opened: 1, scrolled: undefined });
});

test("starts over from the opening, as what was there fades away", () => {
  expect(pagesAt(5.9)).toEqual(["bread", "radio"]);
  expect(pagesAt(6.1)).toEqual(["walk", "radio"]);
  const leavingAt = (time: number) => story.leavingAt(time);
  expect(leavingAt(6)!.shown).toBe(1);
  expect(leavingAt(6)!.desktop.windows).toEqual(story.desktopAt(5.9999).windows);
  expect(leavingAt(6.25)!.shown).toBeCloseTo(0.5);
  expect(leavingAt(12.25)!.desktop).toBe(leavingAt(6.25)!.desktop);
  expect([0, 7].map(leavingAt)).toEqual([undefined, undefined]);
});

test("stays at its end for as long as it is told to", () => {
  const pausing = new Story({ opening, hand, actions, pause: 2 });
  expect(pausing.duration).toBe(8);
  expect(pagesAt(7.9, pausing)).toEqual(["bread", "radio"]);
  expect(pagesAt(8.1, pausing)).toEqual(["walk", "radio"]);
});

test("shows the same moment however it is reached", () => {
  const before = story.desktopAt(1.2);
  story.desktopAt(40);
  expect(story.desktopAt(1.2)).toEqual(before);
});

test("knows which gesture was made, until it is almost time for the next", () => {
  const gestures = [1, 2, 3.1, 3.3, 4, 5.1, 5.3].map((time) => story.gestureAt(time));
  expect(gestures).toEqual([-1, 0, 0, -1, 1, 1, -1]);
  expect(story.gestureAt(8)).toBe(0);
});

test("a gesture is over a while after the fingers lift", () => {
  const slow = new Story({ opening, hand: { ...hand, duration: 60 }, actions });
  expect([5.9, 6.1].map((time) => slow.gestureAt(time))).toEqual([1, -1]);
});

test("a gesture is not over while what it set off goes on", () => {
  const long = { ...closeTab, duration: 5 };
  const slow = new Story({
    opening,
    hand: { ...hand, duration: 60 },
    actions: [openLink, long],
  });
  expect([8.9, 9.1].map((time) => slow.gestureAt(time))).toEqual([1, -1]);
});

test("knows while a gesture or its action is under way", () => {
  const busy = [2.1, 3.4, 4.1, 8.1].map((time) => story.isBusyAt(time));
  expect(busy).toEqual([true, false, true, true]);
});

test("writes a character for each key", () => {
  const typing = new Story({
    opening: { windows: [{ app: "notes", writing: { text: "Hi!", written: 0 } }] },
    hand: { ...hand, typed: [1, 1.5, 1.8].map((at) => ({ at, character: "a" })) },
    actions,
  });
  const writtenAt = (time: number) => typing.desktopAt(time).windows[0].writing!.written;
  expect([0.9, 1.2, 1.6, 1.9].map(writtenAt)).toEqual([0, 1, 2, 3]);
});

/** Opens the 3D app at 1 second, drags to the left from 2 to 4, and clicks at 5. */
const turning = new Story({
  opening: { ...opening, pointer: { x: 700, y: 400 } },
  hand: {
    duration: 6,
    recognisedAt: [1, 2],
    gestureAgeAt: () => Infinity,
    clickedAt: [5],
    typed: [],
    scrolledAt: () => 0,
    pointedAt: (time) => ({ x: time < 4.5 ? 0 : 4, y: 0 }),
    draggedAt: (time) => ({ x: -Math.min(2, Math.max(0, time - 2)), y: 0 }),
  },
  actions: [openApp("modeller"), middleDrag],
});
const frontAt = (time: number) => turning.desktopAt(time).windows.at(-1)!;

test("a gesture that lasts takes the model and the pointer with it, until the fingers lift", () => {
  const { around } = frontAt(3).orbit!;
  expect(frontAt(4).orbit!.around).toBeGreaterThan(around);
  expect(frontAt(4.4).orbit).toEqual(frontAt(4).orbit);
  expect(turning.desktopAt(3).pointer!.x).toBeLessThan(700);
});

test("a click brings back the window it is on", () => {
  expect(frontAt(5).app).toBe("modeller");
  expect(frontAt(5.1).app).toBe("browser");
});
