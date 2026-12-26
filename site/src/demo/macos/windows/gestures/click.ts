import { smooth } from "../../../helpers/progress";
import { contains, type Point, type Rect } from "../../../helpers/rect";
import { frontWindow, placeOf, type Desktop } from "../../desktop";
import { listParts, rowBoxes, sheetParts } from "./layout";
import type { GesturesApp, Sheet } from "./state";

/** What a click does in our own app, `progress` of the way from 0 to 1 through what it sets off.
 * Nothing, if the app is not in front or the click is on none of its rows. An open sheet takes them
 * all. */
export function clickGesturesApp(desktop: Desktop, progress: number): Desktop | undefined {
  const { gestures, pointer } = desktop;
  const front = frontWindow(desktop);
  if (!gestures || !pointer || front?.app !== "gestures") return undefined;
  const change = (changes: Partial<GesturesApp>): Desktop => ({
    ...desktop,
    gestures: { ...gestures, idle: 0, ...changes },
  });

  const place = placeOf(front);
  if (gestures.sheet) {
    return change(clickSheet(gestures.actions, gestures.sheet, { place, pointer, progress }));
  }
  const row = rowBoxes(place).find(({ box }) => contains(box, pointer))?.row;
  if (!row) return undefined;
  const sheet = { row, opened: smooth(progress), action: gestures.actions[row] };
  return change({ sheet });
}

type Click = { place: Rect; pointer: Point; progress: number };

function clickSheet(
  actions: GesturesApp["actions"],
  sheet: Sheet,
  { place, pointer, progress }: Click,
): Partial<GesturesApp> {
  const { picker, cancel, done } = sheetParts(place);
  if (sheet.isListOpen) {
    const line = listParts(picker).lines.find(({ box }) => contains(box, pointer));
    return { sheet: { ...sheet, isListOpen: false, action: line?.action ?? sheet.action } };
  }
  if (contains(picker, pointer)) return { sheet: { ...sheet, isListOpen: true } };

  // It is greyed until something is chosen.
  const isDone = sheet.action !== undefined && contains(done, pointer);
  if (!isDone && !contains(cancel, pointer)) return {};
  return {
    sheet: progress < 1 ? { ...sheet, opened: 1 - smooth(progress) } : undefined,
    actions: isDone ? { ...actions, [sheet.row]: sheet.action } : actions,
  };
}
