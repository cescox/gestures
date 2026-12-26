import type { Point } from "../../helpers/rect";
import type { Desktop } from "../desktop";

/** Something macOS does when a gesture is made. It draws nothing: it says how the desktop is while
 * it happens, and the screen shows that. */
export type Action = TimedAction | HeldAction;

/** One that is set off by the gesture, then goes on by itself. */
export type TimedAction = {
  /** In seconds. */
  duration: number;
  /** The desktop once `progress`, from 0 to 1, of the action is done. */
  change: (desktop: Desktop, progress: number) => Desktop;
};

/** One that lasts as long as the fingers stay down, and follows them. */
export type HeldAction = {
  /** The desktop once the fingers have gone `by` centimetres of glass. */
  follow: (desktop: Desktop, by: Point) => Desktop;
};

/** For a gesture whose work a demo does not show. */
export const doNothing: TimedAction = { duration: 0, change: (desktop) => desktop };
