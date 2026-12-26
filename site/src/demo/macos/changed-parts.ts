import { isSame } from "../helpers/is-same";
import { around, type Rect } from "../helpers/rect";
import { placeOf, windowUnderPointer, type Desktop } from "./desktop";
import { pointerBox } from "./pointer";
import { SCREEN } from "./size";
import { changedInWindow } from "./windows/gestures/changed-in-window";

const WHOLE: Rect = { x: 0, y: 0, ...SCREEN };

/** The parts of the screen that one desktop can have different from the one `before`. To say more
 * than that is only slower. To say less leaves something old on the screen. */
export function changedParts(before: Desktop, after: Desktop): Rect[] {
  if (!isSame(surroundings(before), surroundings(after))) return [WHOLE];
  const hasPointerMoved = !isSame(before.pointer, after.pointer);
  const litBefore = windowUnderPointer(before);
  const lit = windowUnderPointer(after);

  const inWindows = after.windows.flatMap((each, i) => {
    const place = placeOf(each);
    // Its list can reach out of the window. Any other that draws past its frame has to be here too.
    if (each.app === "gestures") return changedInWindow(place, before, after);
    const isLit = hasPointerMoved && (each === lit || before.windows[i] === litBefore);
    return isLit || !isSame(before.windows[i], each) ? [place] : [];
  });
  if (!hasPointerMoved || !before.pointer || !after.pointer) return inWindows;
  // In one part: it moves by little, and Safari takes as long to send a small part as a larger one.
  return [...inWindows, around(pointerBox(before.pointer), pointerBox(after.pointer))];
}

/** All but what is inside the windows, and the pointer. */
function surroundings({ windows, pointer, gestures, ...others }: Desktop) {
  const frames = windows.map(({ app, place, opened, inDock }) => [app, place, opened, inDock]);
  return [others, frames, pointer === undefined, gestures === undefined];
}
