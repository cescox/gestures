import type { MovementName } from "./hand/movements";
import type { ActionName } from "./macos/actions";
import type { Step } from "./page/steps";
import type { ViewCue } from "./stage/views";
import type { Story } from "./story";

/** What a demo plays, as a section writes it: one movement of the hands, and what it does. */
export type ActOptions = {
  movement: MovementName;
  /** What each of the movement's gestures does, in order. */
  actions: ActionName[];
  /** What it shows, in words, one thing after another. */
  steps?: Step[];
  /** Where the camera goes meanwhile. The last has to be where it begins, for the next round. */
  views?: ViewCue[];
  /** How long it stays at its end before it starts again, in seconds. */
  pause?: number;
};

/** The same, ready to play. Times are in seconds. */
export type Act = {
  /** What happens in it, and when. */
  story: Pick<Story, "duration" | "handTimeAt" | "gestureAt" | "lastGestureAt" | "isBusyAt">;
  steps: Step[];
  /** `grown` is how much of its way to the whole window the device has gone, and `opened` how much
   * of our own app has opened, both from 0 to 1. */
  draw: (time: number, grown: number, opened: number) => void;
};
