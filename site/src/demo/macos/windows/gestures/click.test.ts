import { expect, test } from "vitest";
import { centerOf, type Rect } from "../../../helpers/rect";
import { openApp } from "../../actions/open-app";
import { placeOf, type Desktop } from "../../desktop";
import { SCREEN } from "../../size";
import { click } from "../../trackpad";
import { listParts, rowBoxes, sheetParts } from "./layout";

const place = placeOf({ app: "gestures" });
const { picker, cancel, done } = sheetParts(place);
const row = rowBoxes(place)[0].box;
const fill = listParts(picker).lines.find(({ action }) => action.name === "Fill")!.box;

const desktop: Desktop = {
  windows: [{ app: "browser" }],
  gestures: { actions: { "1 Tap": { name: "Mute" } } },
};

const clickOn = (boxes: Rect[], from = desktop): Desktop =>
  boxes.reduce((each, box) => click({ ...each, pointer: centerOf(box) }, 1), from);

const opened = openApp("gestures").change(desktop, 1);

test("gives a gesture the action chosen from the list, once it is done", () => {
  const chosen = clickOn([row, picker, fill], opened);
  expect(chosen.gestures!.sheet).toMatchObject({ row: "Click", isListOpen: false });
  expect(chosen.gestures!.actions.Click).toBeUndefined();

  const { sheet, actions } = clickOn([done], chosen).gestures!;
  expect(sheet).toBeUndefined();
  expect(actions).toMatchObject({ Click: { name: "Fill" }, "1 Tap": { name: "Mute" } });
});

test("cannot be done before anything is chosen", () => {
  const { sheet } = clickOn([row, done], opened).gestures!;
  expect(sheet).toMatchObject({ row: "Click", opened: 1 });
});

test("gives it nothing when cancelled", () => {
  const { sheet, actions } = clickOn([row, picker, fill, cancel], opened).gestures!;
  expect(sheet).toBeUndefined();
  expect(actions).toEqual(desktop.gestures!.actions);
});

test("fits its list on the screen", () => {
  const { frame, lines } = listParts(picker);
  expect(frame.y).toBeGreaterThan(0);
  expect(frame.y + frame.height).toBeLessThan(SCREEN.height);
  expect(lines.at(-1)!.box.y).toBeLessThan(frame.y + frame.height - 22);
});
