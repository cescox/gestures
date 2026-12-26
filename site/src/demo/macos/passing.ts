import { glide } from "../helpers/progress";

/** Something macOS shows for a moment. It comes in, waits, and goes by itself. */
export type Passing = {
  /** From 0, out of sight, to 1, all in. */
  shown: number;
  /** Seconds since what brought it was set off, until it is gone. */
  idle?: number;
};

/** How long it is there for, coming in too, then how long it takes to go, in seconds. */
const STAY = 3;
const LEAVING = 0.4;
const GONE = STAY + LEAVING;

/** How much of it shows, from 0 to 1. */
export const shownOf = ({ shown, idle = 0 }: Passing): number =>
  idle < GONE ? shown * (1 - glide((idle - STAY) / LEAVING)) : 0;

/** The same, once it has waited for `seconds` more. */
export function wait<T extends Passing>(passing: T, seconds: number): T {
  if (passing.shown < 1) return passing;
  return { ...passing, idle: Math.min(GONE, (passing.idle ?? 0) + seconds) };
}
