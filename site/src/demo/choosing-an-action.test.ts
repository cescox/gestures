import { readFile } from "node:fs/promises";
import { expect, test } from "vitest";
import { Movement, type MovementHeader } from "./hand/movement";
import { unpack } from "./helpers/packed-file";
import { fill } from "./macos/actions/fill";
import { openApp } from "./macos/actions/open-app";
import { placeOf, type Desktop } from "./macos/desktop";
import { Story } from "./story";

const desktop: Desktop = {
  windows: [{ app: "music" }, { app: "browser", place: { x: 28, y: 48, width: 880, height: 700 } }],
  pointer: { x: 520, y: 600 },
  gestures: { actions: {} },
};

async function loadStory() {
  const file = new URL("./hand/movements/choosing-an-action.packed", import.meta.url);
  const packed = await unpack<MovementHeader>(new Blob([await readFile(file)]).stream());
  const hand = new Movement(packed);
  const opening = openApp("gestures").change(desktop, 1);
  return { hand, story: new Story({ opening, hand, actions: [fill] }) };
}

test("the hand's clicks land on our app, and what it chooses is there to use", async () => {
  const { hand, story } = await loadStory();
  const afterClick = (i: number) => story.desktopAt(hand.clickedAt[i] + 0.3);
  const appAfterClick = (i: number) => afterClick(i).gestures!;

  expect(appAfterClick(0).sheet!.row).toBe("Click");
  expect(appAfterClick(1).sheet!.isListOpen).toBe(true);
  expect(appAfterClick(2).sheet!.action!.name).toBe("Fill");
  expect(appAfterClick(3).actions.Click!.name).toBe("Fill");
  expect(appAfterClick(3).sheet).toBeUndefined();

  expect(afterClick(4).windows.at(-1)!.app).toBe("browser");
  const front = story.desktopAt(story.duration - 0.01).windows.at(-1)!;
  expect(front.app).toBe("browser");
  expect(placeOf(front).width).toBeGreaterThan(1200);
});
