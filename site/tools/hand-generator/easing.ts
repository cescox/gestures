import { MathUtils } from "three";

const { clamp } = MathUtils;

/** From 0 to 1 as a hand gets from one place to another: slow, fast, slow, with no jerk. */
export function reach(progress: number): number {
  const u = clamp(progress, 0, 1);
  return u * u * u * (10 - 15 * u + 6 * u * u);
}

export function smooth(progress: number): number {
  const u = clamp(progress, 0, 1);
  return u * u * (3 - 2 * u);
}

/** Up from 0 and back, once. */
export function hump(progress: number): number {
  return Math.sin(Math.PI * clamp(progress, 0, 1)) ** 2;
}

/** No hand is ever still: between -1 and 1, and another way for each `seed`. */
export function wander(time: number, seed: number): number {
  const slow = Math.sin(2 * Math.PI * 0.31 * time + seed);
  const quick = Math.sin(2 * Math.PI * 0.77 * time + 2.1 * seed);
  return 0.6 * slow + 0.4 * quick;
}

/** `value`, but never past `least` or `most`, and with no corner on the way there. */
export function squash(value: number, least: number, most: number): number {
  const limit = value > 0 ? most : least;
  return limit * Math.tanh(value / limit);
}

/** `value`, but never under `least`, and with no corner on the way there. */
export function atLeast(value: number, least: number): number {
  const softness = 0.12;
  return least + softness * Math.log1p(Math.exp((value - least) / softness));
}

/** Something that is turned on and off along a movement. */
export type Switch = { at: number; takes: number; to: number };

export function switchedAt(switches: Switch[], time: number): number {
  return switches.reduce(
    (value, { at, takes, to }) => value + (to - value) * reach((time - at) / takes),
    0,
  );
}
