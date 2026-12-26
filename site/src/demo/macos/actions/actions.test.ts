import { expect, test } from "vitest";
import type { Desktop, Tab } from "../desktop";
import { closeTab } from "./close-tab";
import { dictation } from "./dictation";
import { openApp } from "./open-app";
import { openLink } from "./open-link";
import { openWebsite } from "./open-website";
import { playPause } from "./play-pause";
import { reopenTab } from "./reopen-tab";
import { runShortcut } from "./run-shortcut";

const browser = (...tabs: Tab[]): Desktop => ({ windows: [{ app: "browser", tabs }] });

test("closing a tab shows the next one", () => {
  const desktop = browser({ page: "walk", scrolled: 90 }, { page: "bread" });
  expect(closeTab.change(desktop, 1).windows[0].tabs).toEqual([{ page: "bread" }]);
});

test("a closed tab comes back as it was, in front, and only once", () => {
  const desktop = browser({ page: "walk", scrolled: 90 }, { page: "bread" });
  const back = reopenTab.change(closeTab.change(desktop, 1), 1);
  expect(back).toEqual(browser({ page: "walk", scrolled: 90, opened: 1 }, { page: "bread" }));
  expect(reopenTab.change(back, 1)).toEqual(back);
});

test("closing a tab leaves the last one open", () => {
  expect(closeTab.change(browser({ page: "walk" }), 1)).toEqual(browser({ page: "walk" }));
});

test("a link opens beside the page it is on, which stays in front", () => {
  const desktop = browser({ page: "walk" }, { page: "radio" });
  expect(openLink.change(desktop, 1)).toEqual(
    browser({ page: "walk" }, { page: "bread", opened: 1 }, { page: "radio" }),
  );
});

test("a page without a link stays as it is", () => {
  const desktop = browser({ page: "radio" });
  expect(openLink.change(desktop, 1)).toEqual(desktop);
});

test("an app put away comes back with what it had open", () => {
  const desktop: Desktop = {
    windows: [{ app: "browser", tabs: [{ page: "walk" }], inDock: 1 }, { app: "notes" }],
  };
  expect(openApp("browser").change(desktop, 1).windows).toEqual([
    { app: "notes" },
    { app: "browser", tabs: [{ page: "walk" }], inDock: 0 },
  ]);
});

test("an app that is open behind the others comes to the front at once", () => {
  const desktop: Desktop = { windows: [{ app: "modeller" }, { app: "notes" }] };
  expect(openApp("modeller").change(desktop, 0.1).windows).toEqual([
    { app: "notes" },
    { app: "modeller" },
  ]);
});

test("an app that is not open gets a window, in front", () => {
  const { windows } = openApp("shortcuts").change(browser(), 0);
  expect(windows.at(-1)).toEqual({ app: "shortcuts", inDock: 1 });
});

test("a website opens in a tab of its own, and brings the browser to the front", () => {
  const desktop: Desktop = {
    windows: [{ app: "browser", tabs: [{ page: "walk" }] }, { app: "notes" }],
  };
  expect(openWebsite("radio").change(desktop, 1).windows).toEqual([
    { app: "notes" },
    { app: "browser", tabs: [{ page: "radio", opened: 1 }, { page: "walk" }] },
  ]);
});

test("the music stops and starts wherever its window is", () => {
  const desktop: Desktop = {
    windows: [{ app: "music", song: { elapsed: 9, isPlaying: true } }, { app: "browser" }],
  };
  const stopped = playPause.change(desktop, 1);
  expect(stopped.windows[0].song).toEqual({ elapsed: 9, isPlaying: false, raised: 0 });
  expect(playPause.change(stopped, 1).windows[0].song!.isPlaying).toBe(true);
});

test("a Shortcut leaves its window as it was, and says it has finished", () => {
  const desktop: Desktop = { windows: [{ app: "shortcuts" }] };
  expect(runShortcut.change(desktop, 0.5).windows[0].shortcutRun).toBe(0.5);
  const { windows, banner } = runShortcut.change(desktop, 1);
  expect(windows[0].shortcutRun).toBeUndefined();
  expect(banner!.shown).toBe(1);
});

test("what is dictated goes on from what was typed, whole words at a time", () => {
  const text = "Ask Marco. And buy a rope.";
  const desktop: Desktop = { windows: [{ app: "notes", writing: { text, written: 10 } }] };
  const wordsAt = (progress: number) => {
    const { writing } = dictation.change(desktop, progress).windows[0];
    return text.slice(0, writing!.written);
  };
  const seen = Array.from({ length: 101 }, (_, i) => wordsAt(i / 100));
  expect([...new Set(seen)]).toEqual([
    "Ask Marco.",
    "Ask Marco. And",
    "Ask Marco. And buy",
    "Ask Marco. And buy a",
    "Ask Marco. And buy a rope.",
  ]);
  expect(dictation.change(desktop, 1).windows[0].writing!.microphone).toBe(1);
});

test("dictation leaves a window with nothing to write in as it is", () => {
  expect(dictation.change(browser(), 1)).toEqual(browser());
});
