import choosingAnAction from "./choosing-an-action.packed?url";
import nineGestures from "./nine-gestures.packed?url";
import sixGestures from "./six-gestures.packed?url";
import typingLeft from "./typing-left.packed?url";
import typing from "./typing.packed?url";

/** Everything the hands can do, by name: the files a movement is in, one for each hand, the right
 * one first. */
export const movements = {
  /** Points and clicks its way through our own app: an empty gesture, its picker, an action and
   * Done. Then it clicks on the window behind, and makes a four-finger click. Where it points is
   * measured for the app's layout, from a pointer at 520, 600. */
  "choosing-an-action": [choosingAnAction],
  /** One gesture after another, a moment apart: a three-finger double tap and click, then a scroll,
   * a three-finger tap, a three-finger swipe down and one up, and a four-finger tap. */
  "six-gestures": [sixGestures],
  /** Nine gestures, with nothing between them: a three-finger double tap, a four-finger click, a
   * three-finger tap, a long three-finger drag, a four-finger tap and double tap, a three-finger
   * click, and a triple tap of three fingers and one of four. */
  "nine-gestures": [nineGestures],
  /** Two hands come to the keys and type, the right one rests on the trackpad, lifts its fingers
   * but not its thumb, and makes a three-finger double tap. Then they leave. */
  typing: [typing, typingLeft],
} satisfies Record<string, string[]>;

export type MovementName = keyof typeof movements;
