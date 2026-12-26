import { isSame } from "../../../helpers/is-same";
import { grow, type Rect } from "../../../helpers/rect";
import type { Desktop } from "../../desktop";
import { listParts, litBox, padInWindow, padOnSheet, sheetParts } from "./layout";
import type { GesturesApp } from "./state";

/** How far past their edges the list, and what is in the window, are drawn. The list can also reach
 * out of the window. */
const LIST_SHADOW = 48;
const OUTLINE = 1;

type State = Pick<Desktop, "gestures" | "pointer">;

/** The parts of the app's window at `place` that can look different from `before`: most of the time
 * only its picture of a trackpad, where a gesture is being performed, and what the pointer lights
 * up. */
export function changedInWindow(place: Rect, before: State, after: State): Rect[] {
  const list = [before, after].some(({ gestures }) => gestures?.sheet?.isListOpen);
  if (!isSame(settled(before), settled(after))) {
    return list ? [place, grow(listParts(sheetParts(place).picker).frame, LIST_SHADOW)] : [place];
  }
  const lit = [before, after].map(({ gestures, pointer }) => litBox(place, gestures, pointer));
  const isLitSame = isSame(lit[0], lit[1]);
  if (isLitSame && before.gestures?.idle === after.gestures?.idle) return [];
  // The gesture it performs is the one of the row that is lit.
  const pad = after.gestures?.sheet ? padOnSheet(place) : padInWindow(place);
  const boxes = isLitSame ? [] : lit.filter((box) => box !== undefined);
  return [pad, ...boxes].map((part) => grow(part, OUTLINE));
}

/** Everything in it but how long it has been performing for. */
const settled = ({ gestures }: State): GesturesApp | undefined =>
  gestures && { ...gestures, idle: undefined };
