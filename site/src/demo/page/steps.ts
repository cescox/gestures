/** One of the things a demo shows, in words. */
export type Step = {
  title: string;
  message?: string;
  /** When it starts, in seconds of the demo's movement. */
  at: number;
};

/** The step a demo is at, from the first, or -1 before it, and how much of it is over, from 0 to
 * 1. */
export type CurrentStep = { index: number; progress: number };

/** Each step lasts until the next one, and the last until the end, at `duration`. */
export function stepAt(steps: Step[], duration: number, time: number): CurrentStep {
  const index = steps.findLastIndex(({ at }) => at <= time);
  if (index < 0) return { index: -1, progress: 0 };
  const { at } = steps[index];
  const end = steps[index + 1]?.at ?? duration;
  return { index, progress: Math.min(1, (time - at) / (end - at)) };
}
