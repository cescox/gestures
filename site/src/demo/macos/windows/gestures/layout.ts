import { centerOf, contains, type Point, type Rect } from "../../../helpers/rect";
import { SCREEN } from "../../size";
import { offeredActions, type OfferedAction } from "./offered-actions";
import type { GesturesApp } from "./state";
import type { Phrase } from "../../../translations";

// Where everything in our own app is, for drawing it and for clicking on it. Its measures come from
// the app's sources and from a picture of its real window.

/** The gestures of one number of fingers, as their page groups them. */
const ROW_GROUPS = [
  ["Click"],
  ["1 Tap", "2 Taps", "3 Taps"],
  ["Middle Drag"],
  ["Swipe Left", "Swipe Right", "Swipe Up", "Swipe Down"],
] as const;

export type Row = (typeof ROW_GROUPS)[number][number];

export const SIDEBAR_WIDTH = 215;
export const CONTENT = { x: 235.7, width: 466 };

/** Height over width, as on a Magic Trackpad. */
export const PAD_SHAPE = 110 / 156;

const padBox = (x: number, y: number, width: number): Rect => ({
  x,
  y,
  width,
  height: width * PAD_SHAPE,
});

/** The app's picture of a trackpad, on its page. */
export const padInWindow = ({ x, y }: Rect): Rect => padBox(x + 329, y + 50, 280);

/** The one on the sheet. */
export function padOnSheet(place: Rect): Rect {
  const { frame } = sheetParts(place);
  return padBox(centerOf(frame).x - 130, frame.y + 20, 150);
}

/** Each group's top and height. */
const GROUP_PLACES = [
  { y: 269.7, height: 36.9 },
  { y: 318.4, height: 114 },
  { y: 443.5, height: 35.5 },
  { y: 490.1, height: 154.4 },
];

/** The boxes the rows are in. */
export const groupBoxes = (place: Rect): Rect[] =>
  GROUP_PLACES.map(({ y, height }) => ({
    x: place.x + CONTENT.x,
    y: place.y + y,
    width: CONTENT.width,
    height,
  }));

export function rowBoxes(place: Rect): { row: Row; box: Rect }[] {
  const boxes = groupBoxes(place);
  return ROW_GROUPS.flatMap((rows, group) => {
    const height = boxes[group].height / rows.length;
    return rows.map((row, i) => ({
      row,
      box: { ...boxes[group], y: boxes[group].y + i * height, height },
    }));
  });
}

/** The row the pointer is on. An open sheet covers them all. */
export const hoveredRow = (place: Rect, app?: GesturesApp, pointer?: Point): Row | undefined =>
  pointer && !app?.sheet
    ? rowBoxes(place).find(({ box }) => contains(box, pointer))?.row
    : undefined;

const SHEET = { width: 480, height: 268, fromTop: 52, margin: 20 };

/** The sheet a row opens, and the things in it. */
export function sheetParts(place: Rect) {
  const frame: Rect = {
    x: place.x + (place.width - SHEET.width) / 2,
    y: place.y + SHEET.fromTop,
    width: SHEET.width,
    height: SHEET.height,
  };
  const right = frame.x + frame.width;
  const bottom = frame.y + frame.height;
  const form: Rect = {
    x: frame.x + SHEET.margin,
    y: frame.y + 136,
    width: frame.width - 2 * SHEET.margin,
    height: 36,
  };
  return {
    frame,
    form,
    picker: { x: right - 150, y: form.y, width: 130, height: form.height },
    cancel: { x: right - 162, y: bottom - 44, width: 72, height: 28 },
    done: { x: right - 82, y: bottom - 44, width: 62, height: 28 },
  };
}

const LINE_HEIGHT = 22;
const HEADING_HEIGHT = 27;
const LIST = { width: 236, padding: 6, margin: 6 };

type ListParts = {
  frame: Rect;
  headings: { title: Phrase; y: number }[];
  lines: { action: OfferedAction; box: Rect }[];
};

/** The list the sheet's picker opens. It opens at the picker, moved up as far as it takes to fit on
 * the screen. */
export function listParts(picker: Rect): ListParts {
  const lineCount = offeredActions.flatMap(({ actions }) => actions).length;
  const headingCount = offeredActions.filter(({ title }) => title).length;
  const height = lineCount * LINE_HEIGHT + headingCount * HEADING_HEIGHT + 2 * LIST.padding;
  const frame: Rect = {
    x: picker.x - 12,
    y: Math.min(picker.y, SCREEN.height - LIST.margin - height),
    width: LIST.width,
    height,
  };
  const parts: ListParts = { frame, headings: [], lines: [] };
  let y = frame.y + LIST.padding;
  for (const { title, actions } of offeredActions) {
    if (title) {
      parts.headings.push({ title, y: y + HEADING_HEIGHT - 11 });
      y += HEADING_HEIGHT;
    }
    for (const action of actions) {
      const box = { x: frame.x + 5, y, width: frame.width - 10, height: LINE_HEIGHT };
      parts.lines.push({ action, box });
      y += LINE_HEIGHT;
    }
  }
  return parts;
}

/** What the pointer lights up: a row, or a line of the open list. */
export function litBox(place: Rect, app?: GesturesApp, pointer?: Point): Rect | undefined {
  const litAmong = (boxes: { box: Rect }[]) =>
    boxes.find(({ box }) => pointer && contains(box, pointer))?.box;
  if (!app?.sheet) return litAmong(rowBoxes(place));
  if (!app.sheet.isListOpen) return undefined;
  return litAmong(listParts(sheetParts(place).picker).lines);
}
