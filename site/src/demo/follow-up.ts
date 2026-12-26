import type { ActOptions } from "./act";
import { clamp, glide } from "./helpers/progress";
import { framingAt, type Framing, type ViewCue } from "./stage/views";

/** What a demo goes on to show as the reader scrolls: the device grows to fill the window, our own
 * app opens on it, and one more act plays by itself. */
export type FollowUp = ActOptions & {
  title: string;
};

/** Where the reader is on the way to it. */
export type Approach = {
  /** From 0, where the device was, to 1, where it fills the window. */
  grown: number;
  /** How much the words of each show, from 0 to 1. There is only room for one of them at a time. */
  words: { opening: number; "follow-up": number };
};

/** The same for a moment of the follow-up: how much the device has grown and our app has opened,
 * both from 0 to 1, and the time of its act, in seconds. */
export type OnTheWay = { grown: number; opened: number; time: number };

/** The share of the scroll that the device grows for. It stays as it is for the rest. */
const GROWTH = 0.45;
/** The shares of the growth in which the words of the opening leave, and those of the follow-up
 * arrive. */
const LEAVING = [0, 0.25] as const;
const ARRIVING = [0.55, 0.8] as const;

/** `scrolled` goes from 0 to 1, over all the scroll the follow-up takes. */
export function approachAt(scrolled: number): Approach {
  const share = scrolled / GROWTH;
  return {
    grown: glide(share),
    words: { opening: 1 - shareOf(LEAVING, share), "follow-up": shareOf(ARRIVING, share) },
  };
}

/** Where the camera is as the device grows: on its way from `start` to where the `views` of the
 * follow-up have it at `time`. While our app is closed that is where they begin, so one act can
 * take over from the other without the camera moving. */
export function framingOnTheWay(
  start: Framing,
  views: ViewCue[],
  { grown, opened, time }: OnTheWay,
): Framing {
  const arrival = { from: framingAt(views, 0), to: framingAt(views, time), progress: opened };
  return { from: start, to: arrival, progress: grown };
}

/** How much of a stretch is behind `place`, from 0 to 1. */
function shareOf([start, end]: readonly [number, number], place: number): number {
  return clamp((place - start) / (end - start));
}
