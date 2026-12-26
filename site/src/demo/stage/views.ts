import { glide } from "../helpers/progress";

/** The places a camera can be in: over the whole device, leaning in to read its display with the
 * fingers still in the picture, or over the hands with only the foot of the display. */
export type ViewName = "whole" | "display" | "hands";

/** A view a demo goes to, and when the camera sets off for it, in seconds. Well before 0, for a
 * follow-up that begins there. */
export type ViewCue = { view: ViewName; at: number };

/** Where a camera is: in a view, or on its way from one place to another, from 0 to 1. */
export type Framing = ViewName | { from: Framing; to: Framing; progress: number };

/** How long the camera takes from one view to another, in seconds. */
const TRAVEL_TIME = 1.4;

/** Where the camera is at `time`. It starts on the whole device. */
export function framingAt(cues: ViewCue[], time: number): Framing {
  const last = cues.findLastIndex(({ at }) => at <= time);
  if (last < 0) return "whole";
  const { view, at } = cues[last];
  const from = cues[last - 1]?.view ?? "whole";
  return { from, to: view, progress: glide((time - at) / TRAVEL_TIME) };
}
