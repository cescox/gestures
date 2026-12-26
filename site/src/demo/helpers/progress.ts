/** Keeps to what is from 0 to 1. */
export const clamp = (progress: number): number => Math.min(1, Math.max(0, progress));

/** Eased at both ends, for things that appear, fade or close. `progress` can be out of 0 to 1. */
export function smooth(progress: number): number {
  const t = clamp(progress);
  return t * t * (3 - 2 * t);
}

/** Starts and stops more gently still, for things that travel. */
export function glide(progress: number): number {
  const t = clamp(progress);
  return t * t * t * (10 - 15 * t + 6 * t * t);
}
